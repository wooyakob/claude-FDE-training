import "dotenv/config";
import Anthropic, { toFile } from "@anthropic-ai/sdk";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const client = new Anthropic();

// Skills live at the repo root: claude-FDE-training/skills
const SKILLS_DIR = fileURLToPath(new URL("../../skills", import.meta.url));
const IDS_FILE = join(SKILLS_DIR, "skill-ids.json");

// Every file under a skill folder, with the upload path starting at the folder name
// (e.g. "spec-reviewer/SKILL.md"). The API needs SKILL.md at the folder's root.
async function filesFromDir(dir: string) {
  const paths: string[] = [];
  (function collect(d: string) {
    for (const name of readdirSync(d)) {
      const path = join(d, name);
      if (statSync(path).isDirectory()) collect(path);
      else paths.push(path);
    }
  })(dir);
  return Promise.all(
    paths.map((path) => toFile(readFileSync(path), relative(SKILLS_DIR, path))),
  );
}

// Skill IDs already created, so re-running doesn't make duplicates.
const ids: Record<string, string> = existsSync(IDS_FILE)
  ? JSON.parse(readFileSync(IDS_FILE, "utf8"))
  : {};

const skillDirs = readdirSync(SKILLS_DIR).filter((name) =>
  existsSync(join(SKILLS_DIR, name, "SKILL.md")),
);

for (const name of skillDirs) {
  const files = await filesFromDir(join(SKILLS_DIR, name));

  if (ids[name]) {
    // Already exists: upload a new version so edits to SKILL.md take effect.
    const version = await client.skills.versions.create(ids[name], { files });
    console.log(`[updated] ${name} -> ${ids[name]} (version ${version.id})`);
  } else {
    const skill = await client.skills.create({ files });
    ids[name] = skill.id;
    console.log(`[created] ${name} -> ${skill.id}`);
  }
}

writeFileSync(IDS_FILE, JSON.stringify(ids, null, 2) + "\n");
console.log(`\nSaved IDs to ${IDS_FILE}`);
