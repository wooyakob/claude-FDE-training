---
name: ux-design-spec
description: Write a UX design spec for a prototype - user flows per actor, info hierarchy, info patterns (status colors with text), feedback and error copy, and accessibility built in from the start. Use when someone has a product or technical spec and needs the design spec before building screens, or asks to "make it look good" or improve a prototype's UX.
model: haiku
---

# UX Design Spec

"Make it look good" is a wish, not a spec. This skill turns it into decisions a builder can carry out: what each screen shows, in what order, what it looks like in each state, and what it says when something goes wrong.

Cover both what the interface does and how it should feel to use. For each actor, name the feeling the screen should leave them with (for example, "a worried patient should know within 2 seconds whether to leave now").

## Sections

### 1. User flows
One flow per actor, written as `step -> step -> step`. Include sign-in, permissions and the end state. Give the tap count for new and returning users.

### 2. Info hierarchy
For each key screen, a numbered list of what appears, most important first. Visual weight must match this order: the most important thing looks the most important.

### 3. Info patterns
For each status the user needs to read at a glance, give its range, color, **text label** and icon. Never use color alone to carry meaning (about 1 in 5 people have a disability, and color-only signals exclude many of them).

Example (ClinicWait wait times):
| Range | Color | Label | Icon |
|---|---|---|---|
| 0-30 min | Green | Short wait | ✓ |
| 30-60 min | Orange | Medium wait | ◷ |
| 60+ min | Red | Long wait | ! |

### 4. Feedback and errors
- **Feedback**: for every action, what the interface shows to confirm it worked.
- **Errors**: for every failure, plain-language copy that says what happened, what the user can do next, and how to get help. Never show a raw error code.
- Make labels specific: "Submit" becomes "Update wait time: 25 min".

Example (stale data): "This wait time hasn't been updated in the last 60 minutes and may be wrong. Call the clinic at (555) 010-0100 to check before you go."

### 5. Accessibility (from the start)
List the decisions for this product, not a generic checklist:
- Minimum text size, and support for the platform's larger text settings.
- Contrast for every color in the info patterns.
- Tap target size (at least 44x44 pt), larger for users in hard conditions (gloves, stress, low light).
- Screen-reader labels for status and icons.
- Plain language: no jargon in labels or errors.

### 6. Open design questions
Decisions the spec owner needs to make. One line each.

## ClinicWait reference

Info hierarchy for the patient's clinic screen, most important first:
1. Clinic name
2. Current wait time (with its status label)
3. Last updated
4. Current time
