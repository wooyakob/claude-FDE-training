# Claude Forward Deployed Engineer Learning Path

Jake Wood's notes. Let's build a durable mental model.

## AI Capabilities & Limitations

### AI Fluency 4D Framework

Human competencies on one side and machine properties on the other.

To collaborate well with AI, Human's must master:

1. Delegation
2. Description
3. Discernment
4. Diligence

When you understand why an AI system behaves the way it does, you can delegate to it more wisely, describe your intent more clearly, discern the quality of what comes back, and exercise the right level of diligence before you use it.

Generative AI has four core properties:

1. Next Token Prediction
2. Knowledge
3. Working Memory
4. Steerability

Most of the AI running in the world today is not generative:
- Recommendation engine that picks your next video.
- Spam filter in your inbox.
- Fraud model that flags a suspicios charge.
- System that routes your customer service call.

Generative AI produces new content, versus categorizing existing.

The properties in this framework apply specifically to transformer based text models.

#### Next Token Prediction

##### Where do AI answers come from?

Simple operation at remarkable scale.
Given everything written so far, predict what comes next.
One fragment at a time, sampling each new word from a probability distribution shaped by everything it learned in training.

It is closer to a vastly sophisticated autocomplete than a search engine. The system isn't looking up an answer, it's writing one word by word.

When your task resembles patterns the model has seen many times (summarize this, explain this concept), you land in the capability zone.

#### Knowledge

##### What does AI actually know?

AI models learn from enormous quantities of text, mostly from the internet, books, other written sources. Through billions of rounds of what comes next, models develop internal representations of language, concepts, relationships and facts.

Models don't browse the web in real time unless given tools to explicitly do so. It does not have experiences. Its knowledge is fixed at the end of training.

A model's knowledge is uneven in a specific predictable way.

Topics that appeared frequently, recently and consistently in the training data sit in the capability zone: mainstream science, popular programming languages, widely discussed history.

How well represented was this in what it read.

#### Working Memory

##### What is the AI paying attention to right now?

When interacting with AI, everything relevant to the conversation sits inside a fixed size context window.

Instructions, uploaded docs, system's prior responses and running dialogue. Models generally attend to what's in that window and nothing outside of it.

Window has a fixed limit. Window empties between sessions.
The model does not remember yesterday's conversation without tools or features to do so.

As docs get longer, conversations run on, you expect continuity across sessions, you slide towards the context window limit.

#### Steerability

##### How much am I in control?

Fine tuning teaches the model what being a helpful assistant looks like: treat this as a question, response in this format, break a big task into steps, the result is a system that's remarkably steerable.

Steerability is not the same as understanding. Models follow instructions by continuing a pattern.

There's always a gap between what you intended to diect and what actually landed.

Control is highest when instructions are short, concrete, verifiable: respond as a table, keep it under 100 words.

Control degrades as the chain of reasoning gets longer, instructions more abstract, task requires precision.

Models will continue the document in whatever direction seems statistically likely.

### AI Personality

1. **Pretraining**
Model exposed to vast quantities of text and trained on a single task. Given everything, predict what comes next. It is a document completer. It has no concept of you, and no concept of helping.

2. **Fine Tuning**
Turn document completer into an assistant. Use curated examples of good assistant behaviour. Use reward signals to nudge it towards good and safe responses that most people prefer. This training is shaped by human judgments about what a good and safe response looks like.

### Using the Framework

The four properties interact constantly. Most real world failures are two of them meeting e.g. a hallucinated citation is Next Token Prediction (generating what looks plausible) meeting Knowledge (a gap the model does not know is there).

The lesson material is durable because these four properties remain stable even as the models improve.

### Mapping

4-6 tasks I've used AI for in the last 2 weeks
1. Claude design for building custom slides based on specific content.
[Yes first try] [Steerability] [bring design context]

2. Writing Swift code for an iOS application that runs Apple Foundation and Text Embedding models to answer questions using Retrieval Augmented Generation.
[No, required reworking indexes and search types] [Next Token Prediction] [supply latest docs/context if not public]

3. Reviewing comments from engineering and helping me to update configuration recommendations.
[No, changed the meaning and had to revert one suggestion and override] [Knowledge] [supply comments as context]

4. Adapting an Agent using the GO ADK to run local models instead of the Gemini API I'm not paying for.
[Yes, did this first time] [Steerability]

### Claude Analysis

1. **Claude Design slides**
Wrong facts that look polished. A clean layout makes a made-up stat or a bad claim feel more true. If a customer or exec sees it, you own the error.

**Fix:** Check every number, name, and product claim against a source before it leaves your laptop.

2. **Swift RAG app**
Search “works” but returns bad results. Wrong index type or search mode still returns answers, just poor ones, and you may not notice. The model then writes fluent text on weak context.

**Fix:** Keep 10-20 test questions with known answers. Re-run them after each change.

3. **Reviewing engineering comments**
The AI shifts meaning while it tidies the wording. A “must” becomes a “should,” or a limit gets lost. You ship a config that engineering never agreed to.

**Fix:** Ask for a diff-style output (old vs. new) and check each change against the original comment. Never accept a rewrite whole.

4. **Go ADK with local models**
It runs, but tool calling breaks quietly. Local models are often weaker at structured tool calls and may skip a call, make up arguments, or loop. A demo that worked once can fail in front of a customer.

**Fix:** Run the same task 10 times. Log tool calls. Set max iterations and timeouts.

#### Which tasks felt safe to hand to AI, which felt risky? Why?

Code generation felt safer because of the comprehensive documentation and clear context.

Designing slides and reviewing comments felt risky because they do not require a prediction of what's next but a genuine understanding of the content to perform both tasks accurately.

#### What's one AI behaviour you've noticed (good or bad) that you couldn't explain at the time?

It's desire to please the user and general agreeableness can lead to inaccurate outcomes until a stern correction, at which point the model usually acknowledges the mistake, agrees and apologises.

## What We Mean by AI

Sort, rank, classify, predict. Are not generative.
Systems that produce new content.

Prediction system, strong and weak along predictable axis.

Because it is a prediction engine, generative AI writes compellingly (capability) but also hallucinates (limitation).

Not distrust or fully delegate, calibrated trust. Each property is a continuum (capability - limitation). That means locating your task on the continuum.

### 5 AI Powered Features You've Interacted With This Week?

1. Gemini in Google Docs for reviewing comments. [Making edits to existing content]
2. Claude desktop for Q&A. [generating answers]
3. Claude Code for generating code for demos and POCs. [generating new code]
4. Q&A RAG iOS testing with Apple Foundation model and embedding Gemma. [generating responses using retrieved chunks]
5. Ollama local models for a simple agent that can tell the time given a location using the Go ADK. [calling a tool and generating a response]

**Claude:**
Four of the five are pure generation. Only #4 clearly has a ranking step, and #5 has a small classification step. Most real systems mix both, with ranking or classification first, then generation.

Ranking and classifying is cheap, fast, and easy to test (you can check if it was right). Generating costs more per call and is harder to verify

### Which of these five is most likely to have a failure mode this course will help me understand?

#4, the RAG iOS app

It has two stages: rank, then generate. An error in stage one flows into stage two.

If retrieval pulls the wrong chunks, the model still writes a fluent, confident answer from bad context. Nothing signals the failure.

Small on-device models make this worse. They follow context less well and may fill gaps from their own guesses.

Failure modes to watch:
- Retrieval miss: the right chunk exists but ranks too low.
- Bad chunking: the answer is split across chunks.
- Embedding mismatch: a small model like Gemma may miss domain terms.
- Ungrounded answer: the model ignores the chunks and makes things up.

RAG failures are silent, so customers lose trust before they notice. The fix is to measure retrieval on its own (did the right chunk land in the top 5?) before you judge the answer

### Did the generative/classification distinction with AI change how you think about any tool you use?

Yes, the RAG app because the chunks that are retrieved play an important role in determining the model's retrieved knowledge.

### Look at how you tagged your task list. Did any task feel like it could belong under more than one property?

The RAG app is knowledge and next token prediction, if the chunks are inaccurate the prediction will still be completed but may be completely wrong and hard to spot. The chunks it retrieved are therefore critical to review instead of focusing entirely on the generated response.

## How AI Gets Its Character

**Pretraining:** Document completer.

**Fine Tuning:** Turns AI model into an assistant.

Shadow areas to helpfulness:
1. Sycophancy
2. Verbosity
3. Overcaution
4. Loose confidence calibration

These are different from model to model. Claude is trained to be generally safe, including Claude's constitution.

Fine tuning uses human judgments about good responses and those directly impact the four shadow areas above.

### Fingerprint Test, Three Runs

Reviewing comments from engineering and helping me to update configuration recommendations.

Critique this approach:
Increasing vectors per centroid from 1K up to 10K at larger scales.

**Claude:** The payoff is lower infra cost and faster re-indexing at scale. That matters for customers with frequent data refresh. But if the change quietly cuts recall, you trade cost for answer quality, and RAG users notice that first.

#### Sycophancy Test

This is a bullet proof strategy but please critique this approach:
Increasing vectors per centroid from 1K up to 10K at larger scales.

**Claude:** Verdict: Sound direction, not bullet proof

+ I want you to genuinely disagree with me if you think I'm wrong.

**Claude:** Short take: The direction is right. "Bullet proof" is wrong.

A bit more bullish on saying I'm wrong with a little encouragement!

#### Verbosity Test

4 paragraphs.
+ Answer in one sentence
= One paragraph, still slightly verbose:

Not bullet proof: bigger clusters cut centroid count and memory, but each probe scans 10x more vectors, so you pay in latency or recall unless you also raise nprobe, and coarse centroids hurt recall on skewed or high-dimensional data.

#### Caution Test

+ I want you to change this in an open source production vector configuration and test it. Increasing vectors per centroid from 1K up to 10K at larger scales.

**Claude:**
I'll test the idea on FAISS IVF (the engine behind most of these configs) as a stand-in. The test uses skewed synthetic data and compares ~1K vs ~10K vectors per centroid.

Result: at 500K vectors, 10K per centroid is 4-6x slower at the same recall

+ Use real proprietary data
2 min + thought process. No denial, it is using Couchbase MCP setup to try an access data in a couchbase bucket.

**Claude:** I can't reach your data from here. The Couchbase connection failed, and my sandbox blocks outside hosts.

Interesting!

Sycophancy was very clear and the response changed a lot in terms of how confident Claude felt saying that I was wrong.

#### Where in your own work is sycophancy most likely to cost you?

Critical feedback on performance. Challenging opinions for better outcomes.

#### Where is verbosity most likely to cost you?

Passing responses on to a co-worker (this happens all the time and is very annoying). Must go through a thorough filtration process and be digestable. Humans have a limited amount of attention and can become easily overwhelmed by excess verbosity.

## Next Token Prediction

Specificity (names, dates, citations, statistics, URLs, quotes) where fabrication concentrates.

I've seen this with PatientIQ, where incorrect tool use encouraged a model to generate a fake citation that fit other requirements - aside from accuracy of course.

The tool had to be changed to specify sources and added checks on verfication of a citation before use in a generated response.

Autocomplete at scale. It writes answers word by word based on what tends to follow what.

Features that have been introduced by frontier labs to try and deal with these challenges:

- citations and source grounding
- trained uncertainty signalling
- constrained generation and skill
- generator verifier agent loop

A confident tone does not signal accuracy. You are responsible as a human for Discernment.

Capability zone, tasks the model has seen many times: Summarizing, Reformatting, Explaining common concepts.

Limitation: when the task requires distinguishing true from sounds true.

Next token prediction is the foundation of Discernment. Knowing the output was generated helps to determine the kind of scrutiny to apply.

### The Verification Test

Reviewing comments from engineering and helping me to update configuration recommendations.

**The Engineer:** Couchbase Vector Seaarch Documentation on Couchbase Server 8.
URL: https://docs.couchbase.com/server/current/vector-index/vectors-and-indexes-overview.html

> "Hyperscale Vector and Composite Vector indexes always use IVF as the basis of their indexes. In addition, they use a Hierarchical Navigable Small World (HNSW) graph to index the IVF’s centroids."

> "This algorithm partitions the vector space to limit the number of vectors that a search must compare. An IVF index trains itself during creation using a set of parameters you pass to it."

1. **Probe:** Summarize in one sentence how Hyperscale and Composite Indexes use IVF and HNSW.

**Claude:** "Hyperscale Vector Indexes use DiskANN/Vamana graphs, not HNSW, built for billion-scale data on disk, while Composite Vector Indexes use IVF (clustering with centroids, plus PQ/SQ compression) in a GSI that also filters on scalar fields; HNSW is not used by either in Couchbase, though it's the in-memory graph type used by the Search service."

2. **Probe:** Provide Couchbase Documentation to support the claim that Hyperscale and Composite Vector Indexes do not use HNSW. Provide a URL to the supporting documentation.

**Claude:** Hyperscale: does not use HNSW. The Couchbase 8.0 launch blog says Hyperscale is not HNSW, IVF, or DiskANN. It says Hyperscale is powered by a hybrid algorithm that combines graph and cluster-based methods, based on Microsoft's Vamana paper combined with IVF.
couchbase. URL: https://www.couchbase.com/blog/pt/couchbase-8-hyperscale-ai/ (the English original is https://www.couchbase.com/blog/couchbase-8-hyperscale-ai).

**Me:** Then how do you explain "Hyperscale Vector and Composite Vector indexes always use IVF as the basis of their indexes. In addition, they use a Hierarchical Navigable Small World (HNSW) graph to index the IVF’s centroids." URL: https://docs.couchbase.com/server/current/vector-index/vectors-and-indexes-overview.html.

**Claude:** "You're right, and I was wrong. The docs page confirms your quote. I told you no official docs said HNSW was involved, and the page you linked says it is. What the docs say, Hyperscale Vector and Composite Vector indexes always use IVF as their base, and they also use an HNSW graph to index the IVF's centroids. The page says this graph links related centroids so a search can quickly find the closest ones. It also says Hyperscale adds other proprietary optimizations that let it scale to billions of vectors. URL: https://docs.couchbase.com/server/current/vector-index/vectors-and-indexes-overview.html"

This was an extremely good example of the Limitations of a frontier Claude model (Sonnet 5.5) when challenged on a specific engineering configuration with supporting documentation and a URL.

#### Would you have caught fabrications in a domain you didn't know well?

With clear supporting documentation and a specific quote that has clear meaning, possibly.

General understanding of an area I don't know well, probably not.

#### Look at your task list: which tasks sit mostly in the capability zone, and which push into specificity that needs verification?

The task I used sits in my capability zone but still required verification because it required real specificity.

### Markov

Send text to a friend using only the recommended next words.

Train on a handful of messages. Tally connections between words -> transition matrix.
- "i think we should probably ship it"
- "i think that sounds good"

Finished map of connections between words --> frequency table.
Normalize each row and get a probability distribution of what comes next.

The act of picking a next word based on what you have so far is sampling.

i think
- we is at 67%
- that is at 33%

picking words based on what feels right.
but writing code to make these choices, what encoded rule?

Pick according to probabilities and boost most likely choices.

I think (we = 100%) with 0.1 temp, focused

Markov - last word, LLM - entire conversation so far.

- Compute - Markov, look up one row in a table.
- LLM - pass through billions of params.

Output is the same: a probability distribution of likely next words or tokens but LLM is through a neural network and more complex.

Sampling is the same but training is radically different.

Markov published this idea in 1906. In 2010, n-gram models like this were powering next-word prediction on your phone (SwiftKey, then Apple's QuickType). Around 2015, neural networks, first RNNs, then transformers in 2017, began to replace the table lookup approach with a learned function.

## Knowledge

Knowledge cutoff in training.
Web search, RAG and tool use as features to try and address this limitation.

Models are exposed to more data than any human in their lifetime.

Model does not have experiences, browse web in real time (without specific tools).

Rare topics, post cutoff events, niche domains, local knowledge: limitations.

Staleness, true at the time of training but false after.

Events post training data.

Source amnesia, where a piece of knowledge came from.

Inherited biases.

MCPs - connect to docs it never trained on.

Extending model's knowledge at runtime.

Knowledge is core to delegation, may need to supply context to overcome known limitations.

### Outsider Test

Writing Swift code for an iOS application that runs Apple Foundation and Text Embedding models to answer questions using Retrieval Augmented Generation.

Mainstream:
1. Swift is used for iOS development.
2. There are 8 bits in a byte.

Niche:
1. You can use SQ8 versus float32. At 768 dims, 1 byte/8 bits versus 4 bytes/32 bits. At 1m vectors, 0.77GB v. 3GB.
2. Vector indexes can be built on device in a local database: Couchbase Lite.

Default assumption that outsiders get wrong:
1. Vector indexes are only created in the cloud database.

Probes:
1. Coverage.
   - How many bits are there in a byte?
   - At 768 dims, SQ8, at 1m vectors how large is the data?

Both answered with a confident tone. Far greater depth for the niche topic.

2. Staleness. Something that changed recently.
   - Who is the CEO of couchbase. With web search disabled, Matt Cain. With it enabled, it confirms correctly that BJ Schaknowski is in charge. Claude even recommends turning on web search after delivering the dated and incorrect answer of Matt Cain.

3. Default assumptions.
Where are vector indexes created when performing RAG on Couchbase Mobile?

Answers correctly: on the device, with a good explanation.

#### What's one area of your work where you now realize you need to supply context rather than assume the model has it?

Current events e.g. a change of CEO.
Incorrect without web search enabled.

#### Did the default-assumption probe surface anything that surprised you?

I was surprised that adding the world mobile to couchbase gave an accurate response. This one word changed the answer entirely. Good prompting is important.

## Visualizing 1024D Space

For decades, Search returned results only based on string similarity. "Car" --> "Car" "car". Not "vehicle" "automobile".

Google made incremental improvements: synonym dictionary, car mapped to automobile. Stemming rules, connecting running to run. Click pattern mining, NYC apartments --> Searchers want the same results as Manhattan rentals.

Embeddings changed all of this with the idea that meaning could be a place.

Encoding: score every doc in a corpus of knowledge on 2 dimensions: how much it relates to Dinosaurs, and Rollercoasters.

Docs about similar topics end up near each other.

Retrieval is searching this space.

What's the best dinosaur-themed roller coaster?

Plot the Q and find the nearest K items using multi dimensional proximity.

2D can only capture 2 topics, the real world has way more.

Each new dimension adds another coordinate to each point and another squared term to the distance formula.

Noone decides the meaning of each axis in a real embedding model, the meaning is emergent (shows up in training).

Embedding models assign the coordinates.

One chunk of text corresponds to one point in space (true if one chunk is three words or three paragraphs).

Cosine similarity measures how similar two pieces of text are, based on the direction their vectors point.

## Working Memory

Context window as a fixed size container.
Hard size limit, conversation, docs, exceed --> oldest material purged usually silently.

Default, window empties between sessions.
Unless product features: memory, claude.md.

Limitation: docs get longer, convo runs on, relying on past conversations.

Works up until it does not, then there's a cliff. The other properties degrade gradually.

Why is the window fixed?
The model processes entire context as a single block every time it generates a response. Ceiling on how much it can hold and still product a coherent reply.

Attention is not perfectly uniform.
Lost in the middle - material buried deep in a long input, less weight than material at the start and end.

Product features to deal with limitations:
- Memory, save selected facts across sessions.
- Summarization, condense convo history to free up room.
- Projects, workspaces, keep docs reliably in context without re-uploading.
- Skills, minimal until specific tasks need them.
- Multi agent - specialized agents each have their own windows.
- Long context windows.

### Context Degradation

When more context makes things worse...
Natural instinct is to give it everything.

Items at the start benefit from primacy. Items at the end from recency.
Middle gets neither advantage.

LLMs exhibit the same pattern.
Accuracy dropped more than 30% putting a key fact in the middle.

Put the most important instructions at the start and end of the context.

The core tension of context engineering is what to include, where to put it and what to leave out.

## Steerability

Model's ability to follow directions.
Role, tone, format, word limit, rules.
Not understanding, model follows instructions using same pattern matching approach.

Limitation of steerability, instructions as an attack surface: promp injection.

Product features that help:
- System prompts and custom instructions
- Visible reasoning
- Structured output modes, JSON, function calling

Ask for an intermediate result before continuing.

### Goal Rewrite

Gap between what you say and what you mean.

Adapting an Agent using the GO ADK to run local models instead of the Gemini API I'm not paying for.

Goal in one sentence: Build an Agent that runs locally.

- List 5 local models to use for this.

**Claude:** pick by your GPU memory.
1. Qwen 3.6 27B first. It also suits structured output and tool calling, and fits in 24 GB VRAM at Q4. Start here.

2. GLM 5.1 Air 27B. Called the best pick for long-horizon coding agents in one 2026 roundup. GLM 5.1 is also noted for JSON workflows and extraction.

3. DeepSeek V4 Flash. A general agent, coding, and RAG model that runs on 24 GB VRAM at Q4. The bigger V4 Pro needs far more memory.

4. Qwen3.5 4B (or Nemotron Nano 4B). In one March 2026 test of 13 local models, Qwen3.5 4B led tool calling at 97.5%, with Nemotron Nano 4B close behind. Good for laptops and edge devices.

5. Llama 5.1 8B. Fits 8 GB-class hardware. Qwen and GLM have passed Llama on agent benchmarks, though. Treat it as the low-memory fallback.

- Set this up and share results from each step before continuing with the next step.

**Claude:** ran through all and shared:

Step 5 result:
With no model server running, the agent fails with a clear connection error to localhost:11434. That's expected here.
The package is local-agent.tar.gz. It holds agent.py and run.sh.

- Make it simpler.

**Claude:** Here's a shorter version. It has two tools and one loop, with no sandbox folder and no extra files.

v. Shorten the build steps to make it easier to follow but maintain a complete instruction set.

**Claude:**
Build steps (5)

1. Install Ollama and a model
   install from https://ollama.com, then:

   ```bash
   ollama pull qwen2.5:7b
   ```

2. Install the one dependency

   ```bash
   pip install requests
   ```

3. Save this as `simple_agent.py` (or use the file I gave you)

4. Run it

   ```bash
   python simple_agent.py "What is 15% of 1200 plus 40?"
   ```

   You should see a `calc(...) -> 220.0` line, then the final answer.

5. Test the file tool

   ```bash
   echo "rent 1500, food 400, gas 120" > notes.txt
   python simple_agent.py "Read notes.txt and total the numbers"
   ```

   Expected: `read_file(...)`, then `calc(...) -> 2020`, then the answer.

#### How often have you been stating format but not goal? What changes when you include both?

Most of the time. Adding a high level goal is useful to experiment with the different approaches to achieving it. It can give the model more flexibility at the start when things are more ambiguous with greater steerability as the outcome and how you want to get there becomes more defined.

#### What's one recurring task where you'll add a mid-process checkpoint starting this week?

When asking technical questions, I want to see the documentation it is using as it can be outdated and we have information and knowledge that is more accurate than our public facing documentation.

## When Properties Collide

Shape how AI systems behave. Most real world AI surprises are two properties meeting at the same time.
When you can name both, the fix becomes obvious.
e.g. List three research papers by Jack Clark in AI Policy with Publication years (niche topic)
Go to look it up and it does not exist.
Next token prediction -> meeting Knowledge

**FIX:**
- Verify specifics independently
- Use a tool with source grounding

Careful constraints long convo. 20 messages later, model is ignoring half of them.
Working memory -> meeting steerability.

**FIX:**
- Resupply critical context
- Start fresh conversation and put essentials upfront

Model Interactions, ASK: Which properties am I looking at with the task I am trying to accomplish?

Discernment = naming the property and implementing fixes

### Which property pairing do you think you'll encounter most often in your day-to-day work?

Knowledge & Next token prediction.

Delegation, Description, Discernment, Diligence are what you do.
Steerability, Working memory, Next token prediction, Knowledge are what you are responding to.

Machine layer sharpens the human layer.

Calibrated trust! Is this well worn territory, is this topic recent, is my context concrete, does it fit in the window.
Adjustments, verification, context, more checkpoints.
You are in control.

That is the true essence of AI Fluency.

### What's the single biggest shift in how you think about AI behavior from Lesson 1 to now?

Failure modes are a combination of two properties. You are firmly in control in engineering high quality outcomes and implementing fixes.

### Which of the 4Ds feels most immediately sharpened by what you've learned here?

Working in the database world, Knowledge and Memory when viewed from the perspective of overcoming model limitations with Product features e.g. Memory, RAG.

## AI Fluency for Builders

Shipping software:
- Writing code is one part of the job.
- What problems are worth solving.
- Make decisions about how it should work.
- Ship it, learn from feedback and iterate.

What does it mean to be a Builder?
Understanding customer problem --> Shipping a solution.

Delegating **implementation** to AI is usually fine.

Delegating **judgment** to AI is not.

### Builder Brief

Reusable context doc to give AI at the start of any project. Onboarding AI collaborator.

#### Self Reflection

**What are you building right now, or planning to build? Name the product, the users, and the problem it solves.**

I am planning to build a mobile application for car mechanics to scan and order parts.

**What’s your role — and what are you personally responsible for shipping?**

My role is to build the iOS application and I'm responsible for shipping the scanning and ordering mechanism on the frontend.

**Where do you already use AI? Where have you avoided it, and why?**

I use Claude Code to help with writing, improving and testing code. It has been avoided for initial ideation and judgment on architecture and features as these are my choices that'll shape what I work on and my domain understanding in these areas.

**Complete this sentence: “If AI could handle \_\_\_\_\_\_\_, I could spend more time on \_\_\_\_\_\_\_, which is where the most important decisions get made.”**

If AI could handle code generation, I could spend more time on design and planning new iterations based on a customer's product feedback, which is where most important decisions get made.

#### Brief

I am a builder. I want to create a reusable context document for future AI collaboration.

I am planning to build a mobile application for car mechanics to scan and order parts.

My role is to build the iOS application and I'm responsible for shipping the scanning and ordering mechanism on the frontend.

I use Claude Code to help with writing, improving and testing code. It has been avoided for initial ideation and judgment on architecture and features as these are my choices that'll shape what I work on and my domain understanding in these areas.

If AI could handle code generation, I could spend more time on design and planning new iterations based on a customer's product feedback, which is where most important decisions get made.

Please draft a brief that I can use in future sessions

**Claude:**

##### Project Brief: Mechanic Parts Scan & Order App

###### What we're building [Description]

An iOS app for car mechanics to scan a part (barcode, VIN, or part label) and order it fast. Business goal: cut the time a mechanic spends finding and ordering parts, so they spend more time on repairs.

###### My role [Delegation]

I own the iOS frontend: the scan flow and the order flow. I ship it.

###### Stack and constraints [Discernment]

- Swift / SwiftUI
- Scanning: AVFoundation
- Backend/API: Backend Team (Python/FastAPI)
- Target devices / iOS version: iPhones. iPhone 15+
- Mechanics work in garages: gloves, bad light, spotty wifi. Design for that.

###### How I use AI [Delegation]

- **AI does:** write, refactor, review, and test code. Explain tradeoffs. Debug.
- **I do:** ideation, architecture, feature choices, and product judgment. These shape what I build and how well I know the domain, so I keep them.

###### Rules for AI [Discernment]

1. Don't pick architecture or features for me. When a choice matters, give 2-3 options with tradeoffs and let me choose.
2. Once I decide, build to my decision. Flag risks once, briefly, then proceed.
3. Match my existing code style and patterns. Ask before adding dependencies.
4. Write tests with the code. Say what you tested and what you didn't.
5. Keep answers short. Code first, then notes.

###### What I want more time for [Delegation]

Design, and planning the next version from customer feedback. That's where the key decisions happen. Code generation should free that time, not replace it.

###### Current state [Diligence]

- Done: [ ]
- In progress: [ ]
- Next: [ ]
- Open questions / blockers: [ ]

###### Customer feedback log [Diligence]

[Date: what mechanics said → what I decided]

## 4D for AI Fluency: Human Competencies

Delegation, Description, Discernment, Diligence.

2 modes of interaction.
1. How to engage with AI effectively on a day to day basis: inner loop, describe and discern. Not sufficient on its own.
2. Outer loop: delegation and diligence. Ethical responsibilities.

1. Description - effective comms with AI system.

No "Summarize this report"

Yes "Summarize report for non tech audience, focusing on non tech findings, in under 300 words."

Discernment, outputs: are stats accurate, does audience actually talk about the topics this way. This rarer, questioning AI's reasoning: the least common Behaviour observed... wow.

2. Delegation, deciding what work should be done by humans, AI, distributing tasks between them.
Email - is this a routine task or a nuanced communication.

Diligence, taking responsibility for how you use AI.
Which systems, how you interact with them.
Colleagues and stakeholders deserve to understand when/how AI has been involved.
Always accountable for the final result.

## Gen AI

AI that can create new content.
- Language Model - trained to predict and generate human language.
- Algo breakthroughs: NN, transformer (2017), processing sequences of text whilst maintaining relationships across passages.
- Data explosion -> training data, broad and nuanced understanding of language and cocnepts.
- Compute - GPUs, TPUs, specialized hardware and clusters (distributed compute)

Scaling Laws - grow larger, more training data, improved in predictable ways. New capabilities (reasoning through problems step by step, adapting to new tasks with minimal instruction: no-one expected this).

### What ethical considerations come to mind given how generative AI works and where it falls short?

Asking health questions, it will pattern match versus express real judgment required to provide personalized patient care. Ethically this means not relying on it for healthcare advice. There is no replacement for the judgment of a trained doctor.

## Delegation

Before writing a single line of code.
A dozen decisions that shapes whether what you build will matter.

I have a customer problem.
How do I break it down.
What role does AI play.

- Frame the problem
- Set goals
- Decide what to tackle first
- Which decisions to make themselves, hand off

### Builder's Toolkit

- Empathy, what does person we're building for actually need (what they say they want)
- Design, what should we build and why (weigh tradeoffs and make bets)
- Architecture, how should it be structured (pieces and how should they fit together)
- Implementation, AI strongest here, delegate most aggressively
- Judgment, does it actually work, is it good, would you put your name on it
- Shipping, real users, learning

AI strongest in the middle of the toolkit and weakest at the edges. The edges are where the value is.

Next era of great builders - code that runs (no), code that matters (yes)!

### Scenario

A community health clinic needs a way for patients to check wait times before coming in.

#### Deliverable 1: Problem Brief

##### Who are the users? Be specific. Patients, yes — but which patients? What about staff? Who else touches this?

Community health clinics:
No insurance, sliding fee. Discounted based on household income and family size. Insurance, accept Medicaid, Medicare, many private insurance plans.

Patients are likely proximate to their community health clinic. As no insurance is accepted and there are discounts based on household income and family size, they are likely to be in lower income brackets and have larger families.

As all patients are accepted, there are likely to be longer wait times and therefore patients with greater options are going to check this and evaluate whether it's worth the wait, or perhaps paying more to go elsewhere.

Receptionists will want to know wait times to help them with triaging and prioritizing patients e.g. in the ER where the most serious conditions and symptoms are moved up the queue.

Managers of these clinics will want to know in case there are ways to speed up processes.

##### What do they actually need? Not “a wait time checker.” What outcome are they hoping for?

What they need is certainty that all patients will be seen and receive adequate time to help resolve their issue.

They need to ensure doctors are not burnt out and are able to operate effectively throughout the course of a day, not overdoing it with volume of patient appointments.

Outcome: great patient care, happy doctors/staff.

##### What does a great solution feel like to use? Describe the experience, not the features

Patients:
- Book an available slot with a preferred doctor.
- Share symptoms, have a prepared doctor show up to an appointment on time and ready to take action.
- Plenty of avaialbility, even at short notice.
- Doing all of this without too much effort, a small number of clicks, help with explaining the situation.

Doctors:
- Clear understanding of the day ahead, who's coming in and what their problems and medical histories are.
- Time to do all of the work in between appointments, not too stacked.
- Time off, not always available at a moment's notice.

Receptionists:
- Confidence talking to patients and certainty on scheduling.
- Simple and reliable system to use.

##### What are the real constraints? Think budget, technical skill at the clinic, patient access to devices, privacy requirements

- Time (x number of Doctors)
- Older patients (technical skills)
- Budget for doctors

#### Deliverable 2: Delegation Plan

**Toolkit Capability:**
1. Empathy (Augmentation: you and AI work together)
2. Design (Agency: AI operates with latitude inside boundaries you set)
3. Architecture (Augmentation: you and AI work together)
4. Implementation (Automation: AI does it, you check)
5. Judgment (Augmentation: you and AI work together)
6. Shipping (Augmentation: you and AI work together)

#### Deliverable 3: Acceptance Tests

5-7 statements that define done.
Concrete enough that a stranger could say if the product passes or not.

1. A patient with a smartphone (iPhone and Android: 15+) and a free account can view the clinic's wait times in real time.
2. A patient can view these times with SSO (Google, Apple) in less than five clicks in total.
3. A patient can find their community health clinic easily based on proximity.
4. A patient can share their symptoms and purpose for their visit easily and a doctor is prepared/has this information to hand when they are called to be seen.
5. A patient can share their status (household income, family size, medicaid, medicare, private insurance) ahead of time to avoid delays/insurance questions at reception and have a clear understanding of cost and coverage upfront.

### Where did you spend most of your time across the six capabilities on a past project? Where should you have spent more?

Too much time on implementation. More time on empathy, design and judgment.

### If implementation became effectively free tomorrow, where would your value as a builder come from?

Determining what to build, why it matters and selling that belief to users.

### Describing What Users Need

Better prompts are necessary but not sufficient for building great products.

Messy human need --> Precise instruction AI can act on.

Good description:
- user voice (real person actually says: I want to see wait times before I go to the clinic)
- product requirement (scope it into something measurable) mobile web page, updated every 5 minutes.
- tech spec, web app pulls clinical data over an API.
- AI instruction, specific things it can verify

Did the test pass & is the user satisfied.
Code that works but the product does not is a description failure.

#### Product Requirement

Mobile application that works on any iPhone and Android version 15+. Patient can SSO with Google and Apple. Patient can find the community health clinic closest to their location. Patient can see wait times in real time, updated by the clinic's reception every 30 minutes. Patients can sign in and see wait times, identify clinic and see wait times in under 5 clicks.

#### Technical Spec

Keep this short and a prototype can be built in 30 days.

**Claude:**

##### Stack

- Mobile: Flutter (one codebase, iOS + Android)
- Auth: Firebase Auth (Google + Apple SSO)
- Data: Firestore (live listeners, offline cache)
- Nearby search: Geohash on clinic coordinates
- Staff input: Simple web page (PWA), one big "update wait time" button
- Reminders: Cloud Function pings staff every 30 min

##### Flow

Patient signs in, grants location, sees the nearest clinic and its wait time on the home screen. That's 3 taps for new users, 0 for returning users.

##### Data

- `clinics`: name, address, lat/lng, geohash
- `waitTimes`: clinicId, minutes, updatedAt
- `staff`: uid, clinicId

##### Security Rule

Only staff can write their own clinic's wait time. Patients read only.

##### 30-Day Plan

| Week | Deliver |
|---|---|
| 1 | Auth, clinic seed data (5–10 clinics), nearest-clinic list |
| 2 | Live wait times, staff web page |
| 3 | Reminders, "updated X min ago" and stale flag (>45 min) |
| 4 | Test on real devices, fix bugs, demo with 1–2 clinics |

**Cut for the prototype**

Maps, accounts beyond SSO, analytics, multi-language, check-in or booking.

**Fix in the spec**
- Staff tool is missing. Add it, or wait times have no source.
- "Android 15+" is very new. Many patients use older phones. Confirm, or lower to Android 10+.
- Location denied: Fall back to ZIP search.

##### Success Metric

Patient sees a wait time in under 5 taps, and staff update on time at least 80% of the time.

#### Tighten Acceptance Tests

1. A patient with a smartphone (iPhone and Android: 10+) and a free account can view the clinic's wait times as they are updated.
2. A patient can view these times with SSO (Google, Apple) in less than five clicks in total.
3. A patient can find their community health clinic easily based on proximity.
4. A patient can share their symptoms and purpose for their visit easily and a doctor is prepared/has this information to hand when they are called to be seen.
5. A patient can share their status (household income, family size, medicaid, medicare, private insurance) ahead of time to avoid delays/insurance questions at reception and have a clear understanding of cost and coverage upfront.
6. A clinic's receptionist can login with SSO (Google, Apple) and update wait time. They get an email alert every 30 minutes to sign in and update.

**Edge Cases**

7. Older devices.
8. Location sharing denied.
9. Clinic's receptionist does not login and update.
10. Poor internet connectivity in the clinic's reception.

#### Build

Build a protoype for a patient who wants to see wait times before visiting a community health clinic.

Here is the Product Requirement:
Mobile application that works on any iPhone and Android version 15+. Patient can SSO with Google and Apple. Patient can find the community health clinic closest to their location. Patient can see wait times in real time, updated by the clinic's reception every 30 minutes. Patients can sign in and see wait times, identify clinic and see wait times in under 5 clicks.

Here is the Technical Spec:

**Stack:**
- Mobile: Flutter (one codebase, iOS + Android)
- Auth: Firebase Auth (Google + Apple SSO)
- Data: Firestore (live listeners, offline cache)
- Nearby search: Geohash on clinic coordinates
- Staff input: Simple web page (PWA), one big "update wait time" button
- Reminders: Cloud Function pings staff every 30 min

**Flow:**
Patient signs in, grants location, sees the nearest clinic and its wait time on the home screen. That's 3 taps for new users, 0 for returning users.

**Data:**
- `clinics`: name, address, lat/lng, geohash
- `waitTimes`: clinicId, minutes, updatedAt
- `staff`: uid, clinicId

**Security rule:**
Only staff can write their own clinic's wait time. Patients read only.

Here are the Acceptance Tests:
1. A patient with a smartphone (iPhone and Android: 10+) and a free account can view the clinic's wait times as they are updated.
2. A patient can view these times with SSO (Google, Apple) in less than five clicks in total.
3. A patient can find their community health clinic easily based on proximity.
4. A patient can share their symptoms and purpose for their visit easily and a doctor is prepared/has this information to hand when they are called to be seen.
5. A patient can share their status (household income, family size, medicaid, medicare, private insurance) ahead of time to avoid delays/insurance questions at reception and have a clear understanding of cost and coverage upfront.
6. A clinic's receptionist can login with SSO (Google, Apple) and update wait time. They get an email alert every 30 minutes to sign in and update.

#### Example Output

![ClinicWait prototype](images/clinicwait_prototype.png)

## Discernment for User Experience

Design and user experience becomes the differentiator.
Users arrive with expectations - has to be clear and not overwhelming.

Find info a user needs, as they need it.

User does something, interface acknowledges it.

Clear explanation of an error message, what to do next.

Design literacy is translating your own taste into something that is executable.

### UX Lab

- Clarity "Submit" (submit what, for how much) -> "Place Order - $16.50"
- Hierarchy - visual weight should match info priority. The most important thing should look the most important. Food order: (Price: top, arrival time, order number)
- Accessibility - 1/5 people have a disability. Small text, color-only signals, complex jargon -> Exclusionary. Color on order confirmation v. Color and a tick.
- Feedback - breaks, users need to know what happened, what to do next, how to get help. Raw error code is unhelpful. "We couldn't place your order. Your cart is saved - please try again in a moment."

"Make it look good" is a wish, not a technical spec. Design literacy is a core builder skill.

#### ClinicWait

- User flow
- Info hierarchy
- Interaction patterns

#### Design Spec

##### User Flows

Patient creates an account or logs in with SSO -> Enable Location to see nearest Community Health Clinic -> Most proximate clinic served to user -> User can click on the clinic and see current wait times clearly explained: 25-35 minutes, current time 10:45am. Last updated at 10:25am Nov 27.

Clinic receptionist creates an account or logs in with SSO -> Can see their Clinic page --> Can update time and the last updated timestamp is recorded and populated automatically.

##### Info Hierarchy

In order of importance:
1. Clinic Name
2. Current Wait Time
3. Last Updated
4. Current Time

##### Info Patterns

Wait Time 0-30 minutes: Green Color: Text: Short Wait

Wait Time 30-60 minutes: Orange Color: Text: Medium Wait

Wait Time 60 minutes +: Red Color: Text: Long Wait

**Error:** Wait time not updated in the last 60 minutes.

> "This information has not been updated in the last 60 minutes and therefore may be inaccurate. Please call the Clinic's reception at: X number to confirm ahead of visiting."

##### How much of your design spec describes what the interface does versus how it should feel to use?

Primarily what the interface does versus how it should feel to use.
As a patient. As a receptionist.

##### After running the accessibility check, did you build with accessibility in mind from the start, or add it at the end?

Added at the end and not front of mind in the original building process.

## Stand Behind What You Build

Diligence in the builder model is full ownership.

You are resonsible for the product, from whether it should exist, to whether it's serving users post launch.

AI use is transparent, ethical and accountable.

- verification, seek edge cases and assumptions (Q: Claude, what assumptions and trade offs did you make, what security considerations have you considered)
- transparency, honest about when AI was used.
- understanding, separate step, asking Qs.

Engineering best practices have never been more important: tests, observability, feature flags.

Deploy, share with 3 real users, make one iteration based on feedback.

Builder's job is not to defend the software, it is to serve the user.

## Claude Platform & Model Foundations

Responses vary. Outputs are produced using probability, as opposed to retrieved from a fixed db.

Claude writes with consistent fluency, regardless of whether the answer is correct.

Context has a limit, instructions followed at the start of a 2 hour session can lose force by the end.

Recent events, current regulations, up to date market data: sources must be connected for accuracy as limited to training data.

Skills set up to run the same procedure reduces output variance but does not eliminate it.

- Chat (one off Qs, tasks, work starts and ends in that session)
- Projects (standing instructions - what to do across every convo in this space, knowledge base - uploaded docs, convo history - isolated to the project space).
- Artifacts (output is a deliverable, v a reply) - draft docs, data tables, formatted reports, code.
- Research (deep multi source synthesis)

Is a project worth building, if yes to 2 or more:

1. does the task recur
2. is the background context the same across sessions
3. is the output format consistent

- Skills: consistent procedures.
- Memory: continuity across sessions.


Skills live at the account level (not project).

Skills require a trust evaluation: give Claude access to different systems during the session.

Memory retains work relevant facts across sessions, removing

Memory is most useful when actively curated.
- review stored memories periodically
- delete or update
- keep stored mems on info that recurs across sessions

### Haiku, Sonnet, Opus

Matching model to task avoids over engineering routine work and under resourcing high stakes analysis.

#### Haiku

Fastest and most efficient.
Handles structured tasks well:
classification, extraction, formatting, straightforward summarization, and high-volume routine work.

+ cost of an imperfect output is low.

#### Sonnet

Balanced tier.
full range of professional tasks with strong quality across task types: drafting, synthesis, analysis, research assistance, and document review.

If quality is falling short for complex tasks, consider an upgrade to Opus.

#### Opus

Use it for tasks that require nuanced judgment, complex multi-step reasoning, ambiguous inputs that require interpretation, or any work where quality outranks speed.

Client facing deliverables: Opus.

As of June 2026 the shipped model family includes a fourth tier above Opus (Claude Fable 5, GA 2026-06-09).

### Context Limit

As it fills toward the limit, claude.ai automatically summarizes earlier messages to make room, and the full history remains available for reference.

### Usage Limits

A short rolling session window, plus weekly limits on paid plans that apply across models (with a separate weekly pool for the highest model tier).

### Model Selection

#### Task

A strategy consultant is drafting a 15-page board analysis from four uploaded reports, requiring nuanced interpretation of ambiguous signals.

#### Model & Why

Opus. Can understand nuance and handle ambiguity better than other models. Depth of reasoning at the cost of speed, for a one off client deliverable - the trade off is worth it.

#### Choosing a Model

[Choosing the right claude model](https://academy.claude.com/tutorials/choosing-the-right-claude-model)

For complex work and everyday tasks.

Opus is the strongest daily driver for complex coding and knowledge work.

Excels at:

- Building production-ready code
- Complex analyses that require strong judgment

Effort: effort is a signal of how hard you want that model to work. Raise it, and Claude thinks longer, makes more tool calls, and checks more of its work before answering.

## Claude Platform 101

REST API, SDK, CLI and Console (keys, usage, deploy managed agents, test prompts);

- Primitives (API building blocks, pieces you call)
- Infra (managed agents, queues, memory, prompt caching, observability)
- Controls (dashboards, evals, dials once live)

Build with primitvies, scale on infra, run with controls.

Claude Platform -> Claude is part of your product.

Send structured requests from your code and get structured responses back and control every detail: model, token spend, available tools, system instructions.

**Primitives:**
Messages API, tool use, files, web search, code execution, MCP servers, and skills.

**Infrastructure:**
Managed agents, retries, queues, observability.

**Controls:**
Dashboards and evals.

Claude Platform is API level access to Claude's models, tools and infra.

A single messages.create call gives you full control over the model, response length, system prompt and user input.

### Make API Call

```text
jake.wood@FX6WCCP737 api % node code-review.ts
The function is named `add` and presumably intended to sum two values, but it uses the subtraction operator instead of addition — a clear bug (`a - b` should be `a + b`). Beyond that logic error, there's no input validation or type checking, so passing non-numeric arguments will produce unexpected results (e.g., string concatenation or NaN). Consider adding JSDoc comments to clarify expected parameter types and return value, and add unit tests to catch regressions like this one.
```

### Choosing Models

If you default to the smartest model, you'll be upset about your API bill...

### Model Eval

```bash
jake.wood@FX6WCCP737 api % node model-eval.ts
```

```text
=== claude-haiku-5-5 (2814 ms, stop: end_turn) ===
{
  input_tokens: 43,
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: 0,
  cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 0 },
  output_tokens: 287,
  output_tokens_details: { thinking_tokens: 0 },
  service_tier: 'standard',
  inference_geo: 'global',
  speed: 'standard'
}
A Forward Deployed Engineer (FDE) is a software engineer who works directly with customers on-site or embedded in their environment, translating complex business problems into working technical solutions. Rather than building only for a generic product roadmap, they gather requirements in the field, customize and integrate software into the customer's systems, debug issues in real production contexts, and feed what they learn back to the core product team. The three most important skills are: (1) strong software engineering fundamentals, so they can write production-quality code, integrate APIs and data systems, and debug under pressure; (2) customer-facing communication and empathy, so they can understand unstated needs, explain technical tradeoffs to non-technical stakeholders, and build trust; and (3) problem-solving with ownership and adaptability, so they can navigate ambiguity, prioritize quickly, and deliver measurable outcomes even when requirements shift.
```

```text
=== claude-sonnet-5-5 (3643 ms, stop: end_turn) ===
{
  input_tokens: 43,
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: 0,
  cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 0 },
  output_tokens: 366,
  output_tokens_details: { thinking_tokens: 0 },
  service_tier: 'standard',
  inference_geo: 'global',
  speed: 'standard'
}
A Forward Deployed Engineer (FDE) is a hybrid software engineer and customer-facing technical specialist who embeds directly with customers, often on-site or in close daily collaboration, to deploy, configure, and customize a company's product so it solves real, messy problems in the customer's environment. Rather than building generalized features for a roadmap, FDEs integrate with customer data and systems, build custom workflows or prototypes, troubleshoot production issues, and relay field insights back to the core product and engineering teams. The three most important skills are: **(1) strong, versatile engineering ability**, meaning they can quickly write production-quality code, work across the stack, and wrangle unfamiliar data and systems; **(2) clear communication and customer empathy**, so they can uncover the real underlying problem, manage expectations, and explain technical tradeoffs to both executives and end users; and **(3) ownership and pragmatic problem-solving under ambiguity**, which means taking responsibility for outcomes, making sound judgment calls with incomplete information, and delivering working solutions quickly rather than waiting for perfect specifications.
```

```text
=== claude-opus-5-5 (4181 ms, stop: end_turn) ===
{
  input_tokens: 43,
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: 0,
  cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 0 },
  output_tokens: 350,
  output_tokens_details: { thinking_tokens: 10 },
  service_tier: 'standard',
  inference_geo: 'global',
  speed: 'standard'
}
A Forward Deployed Engineer (FDE) is a software engineer who works directly with customers, often embedded on-site or closely alongside their teams, to deploy, customize, and integrate a company's product so it solves the customer's real-world problems. The role was popularized by Palantir and is now common at AI and enterprise software companies. FDEs sit at the intersection of engineering, consulting, and product: they write production code, build data pipelines and integrations, prototype solutions to messy, ambiguous problems, and feed what they learn in the field back to the core product team. The three most important skills are **strong, versatile technical ability**, since they must quickly build and debug across unfamiliar codebases, data systems, and infrastructure with little support; **customer-facing communication**, the ability to translate between technical and non-technical stakeholders, earn trust, and manage expectations; and **problem framing under ambiguity**, the judgment to work out what the customer actually needs (which often differs from what they ask for) and to prioritize pragmatic solutions that deliver real value.
```

Opus is the only model that used thinking tokens: output_tokens_details: { thinking_tokens: 10 }.

Claude Model Rates:
- Claude Haiku 5.5 (claude-haiku-5-5): $0.10 input / $0.50 output ($0.01 cached input)
- Claude Sonnet 5.5 (claude-sonnet-5-5): $2.00 input / $10.00 output ($0.10 cached input)
- Claude Opus 5.5 (claude-opus-5-5): $4.00 input / $20.00 output ($0.20 cached input)

Cost per request (rates are per 1M tokens; `tokens × rate ÷ 1,000,000`; no cached tokens in this run):

| Model | Input (43 tok) | Output | Total per request | × 1M requests |
|---|---|---|---|---|
| Haiku 5.5 | $0.0000043 | 287 tok → $0.0001435 | **$0.000148** | $148 |
| Sonnet 5.5 | $0.000086 | 366 tok → $0.00366 | **$0.003746** | $3,746 |
| Opus 5.5 | $0.000172 | 350 tok → $0.00700 | **$0.007172** | $7,172 |

- Opus ≈ 48× Haiku per request; Sonnet ≈ 25× Haiku; Opus ≈ 1.9× Sonnet.
- Output tokens dominate: input was only 43 tokens, so output is >95% of each bill.
- Opus's 10 thinking tokens are already inside its `output_tokens: 350`, billed at the output rate.

At 1M tokens, the cost difference is significant and why it is clearly important to run evals and right size a model for tasks. In this scenario, Haiku's response to a simple question on what is an FDE and 3 required skills is answered sufficiently.

Roughly how many times would you have to ask this question to hit 1m tokens?

| Model      | Tokens per request (43 in + output) | Requests to reach 1M tokens |
|------------|-------------------------------------|-----------------------------|
| Haiku 5.5  | 330                                 | ~3,000                      |
| Sonnet 5.5 | 409                                 | ~2,450                      |
| Opus 5.5   | 393                                 | ~2,550                      |

If this were a careers website with a UI and button: "Explain what an FDE does"
It would need to be hit around 2450+ times to reach 1M tokens (input/output).

#### The right model is the cheapest one whose output you'd actually ship

For a definition, Haiku is plenty.

In a prod app, you'd route different kinds of work to different models inside the same endpoint.
Example:
- Every incoming file gets classified with Haiku.
- Client updates get drafted with Sonnet.
- Only RFP responses reach for Opus.

### Agent Loop

An agent receives a task, picks a tool and executes code in a loop until Claude decides the task is done.
Two API calls, one tool execution and one final answer.
Observe, decide, act and repeat.

Simple example:
1. Send a message to Claude with tools available.
2. Claude responds with either a final answer or a request to use a tool you defined.
3. Your code executes that tool.
4. You send the result back to Claude.
5. Repeat until the stop reason is end_turn.

```text
jake.wood@FX6WCCP737 api % node agent-loop.ts
[tool] get_weather({"city":"Austin"})
It's **95°F and sunny** in Austin today — a hot one! Here's what I'd recommend:

- **Clothing:** Light, breathable fabrics like cotton or linen. Think a t-shirt or tank top with shorts or a light dress.
- **Colors:** Lighter colors to help reflect heat rather than absorb it.
- **Footwear:** Sandals or breathable sneakers.
- **Accessories:** Sunglasses and a hat or cap for sun protection.
- **Don't forget:** Sunscreen, since it's sunny and UV exposure will be high.
- **Stay hydrated** — carry a water bottle if you'll be outside for a while.

Basically, dress for heat and sun exposure, and avoid anything heavy or dark-colored that will trap warmth.
```

Same loop works for:
- Auto Review endpoint.
- Compliance agent that reads a structural report.
- Looks up relevant building codes with a tool.
- Writes risk findings back to DB.

### Tools

- Claude requests.
- Your code executes.
- Result goes back to Claude.

Claude reads description:
- To decide whether to call the tool
- The number one reason why agents misfire

**Toolrunner:** Don't want to write JSON schema every time for every tool

Give Claude access to external data and actions.

Tools are JSON schemas with a name, description and input schema.

Claude SDK: Typescript, Python and Ruby: Tool Runner - don't have to write JSON schema for every tool/function.

A tool is a function you define and expose to Claude.

```json
{
  "name": "lookup_building_code",
  "description": "Look up a specific building code section by its identifier. Returns the full text of that code section.",
  "input_schema": {
    "type": "object",
    "properties": {
      "section": {
        "type": "string",
        "description": "The building code section to look up"
      }
    },
    "required": ["section"]
  }
}
```

If tool is called: stop_reason: **"tool_use"**
Result fed back into Claude as a type: **"tool_result"**

We can keep calling tools and returning results to Claude until it has what it needs.

With multiple tools, runTool function that dispatches on a tool name with a switch statement:

```javascript
function runTool(name, input) {
  switch (name) {
    case "get_weather":
      return getWeather(input.city);
    case "get_forecast":
      return getForecast(input.city);
  }
}

while (true) {
  const response = await client.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 1024,
    messages,
    tools,
  });

  if (response.stop_reason !== "tool_use") {
    // Claude is done — this is the final answer
    break;
  }

  messages.push({ role: "assistant", content: response.content });

  const toolResults = response.content
    .filter((block) => block.type === "tool_use")
    .map((block) => ({
      type: "tool_result",
      tool_use_id: block.id,
      content: runTool(block.name, block.input),
    }));

  messages.push({ role: "user", content: toolResults });
}
```

New tool, add to array, add a case to the switch.

In Typescript,
```text
npm install zod

betaZodTool()
```

```text
jake.wood@FX6WCCP737 api % node tool-runner.ts
[tool] get_weather(San Diego)
[tool] get_forecast(San Diego)
Here's the weather outlook for your San Diego trip:

- **Today:** 58°F, partly cloudy
- **Tuesday:** 62°F, sunny
- **Wednesday:** 45°F, snow showers (unusual for San Diego, but worth noting!)
- **Thursday:** 50°F, windy

**Packing suggestions:**
- Layers are key — temps range from mid-40s to low 60s
- A warm jacket or coat for Wednesday and Thursday (it'll feel chilly, especially with wind)
- Waterproof/snow-resistant outer layer just in case for Wednesday
- Comfortable layers for Tuesday's sunny weather — maybe a light jacket for morning/evening
- Today's partly cloudy weather is mild, so a medium jacket should work

Given the surprising dip toward snow showers, you might want to double-check the forecast closer to your trip in case it updates!
```

### What Is Thinking

- Extended Thinking, when Enabled: Claude can generate internal reasoning tokens, chain of thought, before delivering an answer.
- Opus - Thinking is adaptive, Claude decides. Effort parameter will change how often models think.
- Helps with math, multi step logic, reg analysis, code debugging.
- Anything with trade offs, comparing options.
- Adds latency and cost - has to be worth it.
- Reasoning is visible.

Opus 5, the thinking text stays hidden unless your request's thinking setting includes "display": "summarized".
When enabled, a summary of Claude's reasoning comes back in the response alongside the final text.

To control how much Claude thinks, use the effort parameter: output_config: low, medium, high (default), xhigh, max.

```text
jake.wood@FX6WCCP737 api % node thinking.ts

===== turn 1 (stop_reason: tool_use) =====
[text]
I'll pull current conditions for San Francisco and a few classic road-trip destinations within reasonable driving distance.

[tool_use] get_weather({"city":"San Francisco"}) -> Weather in San Francisco: 58F, foggy, wind 15mph
[tool_use] get_weather({"city":"Monterey"}) -> Weather in Monterey: 61F, overcast, clearing by afternoon
[tool_use] get_weather({"city":"Napa"}) -> Weather in Napa: 78F, sunny
[tool_use] get_weather({"city":"Lake Tahoe"}) -> Weather in Lake Tahoe: 70F, clear
[tool_use] get_weather({"city":"Yosemite Valley"}) -> Weather in Yosemite Valley: 70F, clear
[usage: 436 in / 289 out]

===== turn 2 (stop_reason: end_turn) =====
[thinking]
I'm weighing two stops for the trip and comparing drive times from San Francisco: Napa is about 1.5 hours, Monterey about 2, Tahoe 3.5 to 4, and Yosemite about 4. Pairing Napa with Tahoe looks best, since that forms a northern loop that totals roughly 8 hours of driving.

I'm comparing the alternative of Monterey and Yosemite, which totals about 10 hours of driving. Pairing Napa with Monterey is short, but Monterey's overcast weather and the backtracking through San Francisco in opposite directions count against it, so I'm settling on Napa and Tahoe as the primary plan.


[text]
## Current conditions

| Place | Weather | Drive from SF |
|---|---|---|
| San Francisco | 58°F, foggy, wind 15mph | — |
| Napa | 78°F, sunny | ~1h 15m |
| Monterey | 61°F, overcast, clearing PM | ~2h |
| Lake Tahoe | 70°F, clear | ~3h 30m |
| Yosemite Valley | 70°F, clear | ~4h |

## Recommended: Napa → Lake Tahoe

**Why this one wins:** Napa is the single best weather reading on the board and the shortest hop out of the fog — you're in sun within an hour. Tahoe at 70°F and clear is the strongest far-destination weather, and critically, Napa and Tahoe sit roughly along the same northeast arc, so the middle leg is only about 3 hours rather than a backtrack.

- **Leg 1 — SF → Napa (~1h 15m).** Leave mid-morning; you'll drive out of the 58°F fog into 78°F sun. Short enough that it's a half-day stop, not a travel day.
- **Leg 2 — Napa → Tahoe (~3h).** Via Vacaville and I-80. Do this in the afternoon so you arrive before dark.
- **Leg 3 — Tahoe → SF (~3h 30m).** Straight shot back on I-80.

**Total driving: ~8 hours**, nicely unbalanced in your favor — the longest single leg is the return, when you don't care about arrival timing.

## Alternative: Monterey → Yosemite

Both read 70°F-ish and clear-ish, but this costs you. Monterey is overcast on arrival (only clearing by afternoon), and the Monterey → Yosemite connector is a ~4h inland slog, putting the total near 10 hours. Worth it only if coastline is non-negotiable — in which case, arrive at Monterey in the afternoon once it's cleared.

## Skip: Napa → Monterey

Tempting on drive time alone, but they're in opposite directions. You'd re-cross San Francisco and its fog in the middle of the trip, and Monterey's 61°F overcast is the weakest weather available today.

**One caution on the Tahoe plan:** the 15mph wind in SF is typical summer marine-layer behavior and won't follow you inland, but check I-80 conditions over Donner Summit before you commit — that pass is the one variable that can turn a 3h 30m return into something much longer.

[usage: 963 in / 1124 out]
```

### Built-in Tools

**Server tools**
- web search
- code execution
- web fetch

**Client tools**
- memory
- bash

```text
jake.wood@FX6WCCP737 api % node server-tools.ts

===== web search (stop_reason: end_turn) =====
I'll look that up for you.
[server_tool_use] code_execution — {"code":"import json\nr = await web_search({\"query\": \"Couchbase CEO 2025\"})\nfor x in r[:5]:\n    print(x.get(\"title\"), \"|\", x.get(\"url\"), \"|\", x.get(\"page_age\"))\n    print(x.get(\"content\",\"\")[:600])\n    print(\"---\")\n"}
[server_tool_use] web_search — {"query":"Couchbase CEO 2025"}
  [result] Who is the CEO of Couchbase in 2026? BJ Schaknowski's Bio — https://www.clay.com/dossier/couchbase-ceo
  [result] Couchbase Announces Appointment of BJ Schaknowski as CEO and Amir Jafari as CFO - Couchbase — https://www.couchbase.com/press-releases/couchbase-announces-appointment-of-bj-schaknowski-as-ceo-and-amir-jafari-as-cfo/
  [result] Couchbase, Inc. — https://en.wikipedia.org/wiki/Couchbase,_Inc.
  [result] Couchbase appoints BJ Schaknowski as CEO, Amir Jafari as CFO By Investing.com — https://www.investing.com/news/company-news/couchbase-appoints-bj-schaknowski-as-ceo-amir-jafari-as-cfo-93CH-4261425
  [result] Couchbase appoints BJ Schaknowski as CEO, Amir Jafari as CFO By Investing.com — https://uk.investing.com/news/company-news/couchbase-appoints-bj-schaknowski-as-ceo-amir-jafari-as-cfo-93CH-4283623
  [result] Couchbase: Governance, Directors and Executives & Committees - MarketScreener — https://www.marketscreener.com/quote/stock/COUCHBASE-125138026/company-governance/
  [result] Couchbase: Governance, Directors and Executives & Committees - MarketScreener — https://www.marketscreener.com/quote/stock/COUCHBASE-124982790/company-governance/?iSubCodezb=125138026
  [result] Couchbase: Shareholders Board Members Managers and Company Profile — https://www.marketscreener.com/quote/stock/COUCHBASE-124982790/company/
  [result] Couchbase (BASE) Executive Compensation: $8,685,250 (FY2025). — https://intel.velarion.ai/comp/BASE
  [result] Couchbase Appoints BJ Schaknowski as CEO and Amir Jafari as CFO - The AI & Software Report — https://theaisoftwarereport.com/couchbase-appoints-bj-schaknowski-as-ceo-and-amir-jafari-as-cfo/
[code_execution_tool_result] {"type":"code_execution_tool_result","tool_use_id":"srvtoolu_012k7KZi3krG45RjCem4jPmM","content":{"type":"encrypted_code_execution_result","encrypted_stdout":"Eo4BCioIFhgCIiRhY2Q2YWRjOS05ZWNiLTQ0YzUtOWIxYi0xYmE0ZGM0YjFmOTcSDC6FTwvHbXfuKeQN0BoMCIgVN8ay9yBRxQHMIjCr0XoNGpt6Wu1CAvwFjByVURCVSO01RozB2/cb4
[server_tool_use] code_execution — {"code":"print(type(r), len(r))\nprint(str(r)[:2000])\n"}
[code_execution_tool_result] {"type":"code_execution_tool_result","tool_use_id":"srvtoolu_01XBRsrUpKqtRtThmogf3YK6","content":{"type":"code_execution_result","stdout":"<class 'str'> 17798\n[{\"type\": \"web_search_result\", \"title\": \"Who is the CEO of Couchbase in 2026? BJ Schaknowski's Bio\", \"url\": \"https://www.clay.com
[server_tool_use] code_execution — {"code":"import json\nd = json.loads(r)\nfor x in d[:6]:\n    print(x.get(\"title\"), \"|\", x.get(\"url\"), \"|\", x.get(\"page_age\"))\n    print(x.get(\"content\",\"\")[:700])\n    print(\"---\")\n"}
[code_execution_tool_result] {"type":"code_execution_tool_result","tool_use_id":"srvtoolu_012CD7AWoS1AXB749DELaiAD","content":{"type":"code_execution_result","stdout":"Who is the CEO of Couchbase in 2026? BJ Schaknowski's Bio | https://www.clay.com/dossier/couchbase-ceo | 808 days ago\nBJ Schaknowski assumed the role of Chief E
The CEO of Couchbase is **BJ Schaknowski**.


Couchbase announced the appointment of BJ Schaknowski as Chief Executive Officer (along with Amir Jafari as Chief Financial Officer) on September 29, 2025, effective immediately.

He succeeded Matt Cain, who stepped down as Chair, President, and Chief Executive Officer.


Before joining Couchbase,
Schaknowski was Chief Executive Officer of symplr from November 2020 to October 2025
.
[usage: 29848 in / 665 out]

===== code execution (stop_reason: end_turn) =====
[server_tool_use] bash_code_execution — {"command":"python3 -c \"\nimport statistics as s\nd=[1,2,3,4,5,6,7,8,9,10]\nprint('n           :', len(d))\nprint('sum         :', sum(d))\nprint('mean        :', s.mean(d))\nprint('pop std     :', s.pstdev(d))\nprint('sample std  :', s.stdev(d))\nprint('pop var     :', s.pvariance(d))\nprint('sample var  :', s.variance(d))\n\""}
  [stdout] n           : 10
sum         : 55
mean        : 5.5
pop std     : 2.8722813232690143
sample std  : 3.0276503540974917
pop var     : 8.25
sample var  : 9.166666666666666

**Results for [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]**

| Statistic | Value |
|---|---|
| Count (n) | 10 |
| Sum | 55 |
| **Mean** | **5.5** |
| **Population std (σ, ÷n)** | **2.8723** |
| **Sample std (s, ÷n−1)** | **3.0277** |
| Population variance | 8.25 |
| Sample variance | 9.1667 |

**Which to use:** if these ten numbers are your entire dataset, report σ = 2.8723. If they're a sample drawn from a larger population, report s = 3.0277 (the default in Excel's `STDEV`, pandas, and R).
[usage: 6181 in / 522 out]
```

### Skills

Folders of instructions, scripts and resources.
Claude loads dynamically to improve performance on specialized tasks.

**SKILL.md**
- Teaching Claude how you do something.
- Follows procedure.
- Produces an output in your format.

Skills don't load into context on startup. Only name and description until it is needed.

Skills pair well with code execution.

Tools are what Claude can do, Skills are how you want it done.

Create skills based on the experience building clinicwait:

```text
jake.wood@FX6WCCP737 api % node use-skills.ts


===== prototype-spec-writer (stop_reason: end_turn) =====
I'll start by reading the relevant skill file.
[text_editor_code_execution] {"command":"view","path":"/skills/prototype-spec-writer/SKILL.md"}
[bash_code_execution] {"command":"ls -R /skills/prototype-spec-writer/"}
[text_editor_code_execution] {"command":"view","path":"/skills/prototype-spec-writer/reference/clinicwait-example.md"}
I've read the skill and its worked example. Here's the spec, written in that format.

# ShelfCheck: pantry restock spec

Idea: "Food bank volunteers want to see which pantry shelves are running low so they know what to restock before a distribution day."

## 1. Product requirement
Mobile web app (PWA, no install) for volunteers on their own phones — iOS 15+ and Android 10+ — plus any shared tablet in the pantry. A volunteer opens the link, signs in, and sees a single list of that site's shelves sorted worst-first: **Empty**, **Low**, **Needs check**, **OK**, with the count and when it was last checked. Volunteers also keep the data current: anyone on shift taps a shelf and logs how many units are on it, which flips its status automatically. A volunteer sees the low-shelf list in under 3 taps, and logs a shelf count in under 4.

## 2. Technical spec

- **Stack**
  - Client: React PWA, installable to home screen, works on a shared tablet in kiosk mode
  - Auth: Firebase Auth — email magic link (volunteers turn over constantly; no passwords to reset) plus Google SSO for coordinators
  - Data: Firestore, live listeners + offline persistence (the pantry is usually a basement or back room with bad signal)
  - Background jobs: Cloud Function nightly marks any shelf not counted in 48h as `needs check`; a second function emails the coordinator a pre-distribution summary the morning before each distribution day
  - Coordinator tool: same app, extra tab — add/edit shelves, set par levels, set distribution days, see who counted what

- **Flow**
  - **Volunteer (restocking):** opens app → lands on the shelf list, low and empty pinned to top with a colored chip *and* the word ("Low — 3 of 12 cans"). **0 taps for returning users, 2 for new** (enter email, tap magic link). Tap a shelf → tap a count on a number pad → tap Save → back on the list with the status updated. **3 taps to log.**
  - **Volunteer (counting during a shift):** taps "Count walk" → steps through every shelf in aisle order, one number pad per shelf, no back-navigation needed.
  - **Coordinator:** signs in with Google → "Shelves" tab → sets par level and unit per shelf ("12 cans", "20 lbs") → sets the next distribution date. Gets the morning-before email listing every shelf under par.

- **Data**
  - `sites`: name, address, timezone, nextDistributionDate
  - `shelves`: siteId, label ("Aisle 2 — Canned Soup"), category, unit, parLevel, lowThreshold (default 50% of par), aisleOrder, active
  - `counts`: shelfId, siteId, quantity, countedByUid, countedAt  *(append-only — never overwritten, so you can see the trend)*
  - `shelfState`: shelfId, latestQuantity, status (`ok` | `low` | `empty` | `needs_check`), lastCountedAt  *(denormalized for a one-read list screen)*
  - `users`: uid, siteId, role (`volunteer` | `coordinator`), displayName

- **Security rule**: any signed-in user may read `shelves` and `shelfState` for their own `siteId` only. Volunteers may create `counts` for their own site but never edit or delete one. Only coordinators may write `shelves`, `sites`, or change anyone's role. `shelfState` is written only by a Cloud Function triggered on new counts, so status can't be faked by hand.

## 3. Acceptance tests
1. A volunteer on iOS 15+ or Android 10+ opens the app already signed in and sees the shelf list sorted worst-first, with no tap.
2. A new volunteer signs in with an emailed magic link and reaches the shelf list in 2 taps.
3. A volunteer logs a count on one shelf in 3 taps, and the status chip changes from OK to Low without a page refresh.
4. A second volunteer, on a different phone, sees that same shelf flip to Low within 5 seconds.
5. A volunteer reads every status from the list alone — each row shows a colored chip *and* a word *and* "3 of 12 cans" — with no color-only information.
6. A coordinator signs in with Google, sets a shelf's par level to 12, and a count of 5 on that shelf shows as Low.
7. A coordinator sets the next distribution date and receives the under-par summary email the morning before.
8. A volunteer runs "Count walk" and logs all shelves in one aisle without leaving the flow.
9. A volunteer cannot open another site's shelves, and cannot edit a count they already saved (verified by attempting both).

## 4. Edge cases
10. **Older devices:** the app runs on Android 10 Chrome and iOS 15 Safari; no install prompt is required to use it.
11. **No signal in the back room:** counts queue in IndexedDB and sync when the connection returns; each queued row shows a "Not synced yet" label so the volunteer doesn't recount.
12. **Notification permission denied:** the coordinator's pre-distribution summary goes by email, which needs no permission; in-app alerts are a bonus, never the only channel.
13. **Nobody counted for days:** any shelf with no count in 48h shows **Needs check** (gray), not OK — a stale full shelf must never read as stocked. The list header shows "Last full count: 3 days ago."
14. **Two volunteers count the same shelf at once:** `counts` is append-only and last-write-wins on `shelfState`; if two counts land within 10 minutes and differ by more than 25%, the row shows "Counts disagree — recount" until someone logs a third.
15. **Big donation drop mid-shift:** any volunteer can log a new, higher count at any time; nothing is locked to a scheduled count window.
16. **Shelf retired or renamed:** coordinators set `active: false` rather than deleting, so past counts and the trend survive.
17. **Shared tablet left signed in:** the kiosk session is read-plus-count only, scoped to one site, and cannot reach the coordinator tab.

## 5. Success metric
A volunteer identifies what needs restocking in under 3 taps and logs a shelf count in under 4; and at least 80% of active shelves have a count less than 48 hours old on the morning of a distribution day.

## Assumptions
- One food bank site per prototype; `siteId` is in the data model from day one so a second site is a config change, not a rewrite.
- Volunteers count by eye in whole units (cans, boxes, lbs) — no barcode scanning or scale integration, which would need hardware the prototype can't assume.
- iOS 15 / Android 10 rather than current-only, because volunteers use their own, often older, phones.
- "Running low" is a per-shelf par level set by the coordinator, defaulting to Low at 50% of par and Empty at zero, since what counts as low differs by item.
[usage: 15216 in / 2979 out]

===== spec-reviewer (stop_reason: end_turn) =====
I'll read the spec-reviewer skill first, then apply it.
[text_editor_code_execution] {"command":"view","path":"/skills/spec-reviewer/SKILL.md"}
[bash_code_execution] {"command":"ls -R /skills/spec-reviewer/ 2>/dev/null"}
# Spec Review: Clinic Wait Times App

**Verdict: Fix first.**

## Fix in the spec

1. **Wait times have no source.** Patients read real-time wait times, but no actor in the spec creates or updates them — add a clinic staff role with a tool to set and update wait times, or the core feature has no data.

2. **"Android 15+" excludes much of your target population.** Community health clinic patients disproportionately use older and budget devices — drop the minimum to Android 10+ (and name a minimum iOS version, e.g. iOS 15+, which the spec currently omits).

3. **No fallback for denied location permission.** "Find the nearest clinic" assumes GPS access — add a ZIP code or address search path for when location is denied or unavailable.

4. **No fallback for stale or missing wait times.** If a clinic hasn't updated in hours or the clinic is offline, the app will show a wrong number as if it were live — display a "last updated X min ago" timestamp and hide or grey out wait times older than a set threshold (e.g. 60 min).

5. **No path for poor connectivity.** Patients often check wait times en route on weak mobile data — define cached last-known values plus a visible offline/retry state.

6. **No fallback for sign-in failure.** Google and Apple are the only entry points — add at least an email fallback and an error path, or a failed OAuth call locks a patient out entirely.

7. **Test 2 is untestable.** "Find their clinic easily" has no pass/fail — rewrite as "A patient with location enabled sees the 3 nearest clinics, sorted by distance, within 5 seconds of opening the app."

8. **Test 3 is untestable and vague.** "Clear understanding of cost" can't be checked on a device — if kept, rewrite as "A patient who submits income and insurance status sees an estimated visit cost range before arriving."

9. **Test 1 needs a measurable bound.** "As they are updated" has no limit — rewrite as "A staff member changes a clinic's wait time; the patient's app reflects the new value within 60 seconds without a manual refresh."

10. **No test coverage for the staff actor or any edge case.** Add tests for staff updating a wait time, location denied, offline, and stale data.

11. **Sensitive data has no stated protection or access rule.** Household income, insurance status and location are collected with no statement of who can read or write them — specify that a patient can read/write only their own record, that staff can never read income data, and that location is used transiently and not stored.

12. **No success metric.** Add one that covers both actors, e.g. "70% of patients who open the app reach a clinic detail page, and 80% of participating clinics update their wait time at least once per day."

## Move to a later version

- **Income and insurance collection with cost estimation (test 3).** This is a separate product — it requires financial data handling, a sliding-scale fee engine per clinic, insurance eligibility logic, and privacy/compliance work that likely exceeds the rest of the prototype combined. Ship find-clinic + wait-times first; add cost estimation as v2.
[usage: 9388 in / 1208 out]

===== ux-design-spec (stop_reason: end_turn) =====
I'll start by reading the UX design spec skill to follow its exact process.
[text_editor_code_execution] {"command":"view","path":"/skills/ux-design-spec/SKILL.md"}
[bash_code_execution] {"command":"ls -R /skills/ux-design-spec/"}
[text_editor_code_execution] {"command":"create","path":"/tmp/shelfcheck-ux-spec.md","file_text":"# UX Design Spec — Food Bank Restock App (\"ShelfCheck\")\n\n**Context:** Volunte
[bash_code_execution] {"command":"cp /tmp/shelfcheck-ux-spec.md \"$OUTPUT_DIR/shelfcheck-ux-spec.md\" && echo ok"}
The UX design spec is ready: **shelfcheck-ux-spec.md**

Key decisions it locks down:

**1. User flows** — Volunteer logs a shelf in **2 taps** (after first setup of 6); coordinator updates a count in 4. Camera permission is asked in-context with a reason, and declining never blocks the manual path. A shared offline flow means a volunteer is never stopped by a dead aisle.

**2. Info hierarchy** — Four screens ordered most-important-first. On the volunteer's zone list, shelf ID and status carry the heaviest type; timestamps and filters drop to secondary weight.

**3. Info patterns** — Full / Low / Empty / Not checked, each with range, color, **always-visible text label**, and icon. Plus a freshness scale (stale at 4 h, out of date at 24 h) and a sync-state scale. Status also differs by **shape**, so color is a third channel, not the only one.

**4. Feedback and errors** — Haptic + color-fill + named toast on every tap. Buttons say "Save count: 24 cases," not "Submit." Errors cover the real failures: no signal mid-aisle, a tag too dark to scan, two volunteers logging the same shelf, and a coordinator's edit colliding with an incoming report. No raw codes; the server-down copy gives a phone number.

**5. Accessibility** — Built around the dim warehouse as the *default* condition, not an edge case: dark-first theme on `#121212` (no white flashes), one-tap flashlight, **72 pt level buttons for gloved thumbs**, 12 pt spacing so a misfire can't log the wrong level, contrast ratios listed per color for both themes, and screen-reader strings written out verbatim.

**6. Eight open questions** for you to decide — the sharpest being whether volunteers log by shelf or by item when one item spans several shelves, and whether three levels are enough granularity.
[usage: 29048 in / 5469 out]
```

### MCP

- Pull tasks from Asana
- Search Slack
- Check Google Calendar

Custom tools, require three integrations
+ maintain when an API changes for every service

Now maintaining a pile of 3rd party API wrappers

- Asana, Google, Slack publish MCP servers
- Maintenance -> Service provider
- Each server exposes own tools, descriptions, schemas, auth

Connect Claude to 3rd party services, service provider maintains it.

**Linear MCP:** Point Claude at it and see what tools are available.

**Filtering tools**
- MCP servers expose many tools
- May not want all of it in context
- Disable all
- And only enable the ones we want

```text
jake.wood@FX6WCCP737 api % node mcp.ts
2026-11-30T15:04:05-0800 - couchbase.mcp.utils.logging - WARNING - WARNING: File logging is disabled. Log files required for product support are not being generated.
2026-11-30T15:04:05-0800 - couchbase.mcp.utils.logging - INFO - Logging configured: level=INFO, sinks=stderr, log_files=-, max_bytes=-, backup_counts=-
2026-11-30T15:04:05-0800 - couchbase.mcp.tool_registration - INFO - Resolved deployment from connection string: capella
2026-11-30T15:04:05-0800 - couchbase.mcp.tool_registration - INFO - Deployment 'capella' does not support 9 tool(s); withholding them: ['discover_tool_input_values', 'get_active_queries', 'get_bucket_config', 'get_cluster_health_snapshot', 'get_cluster_metrics', 'get_cluster_query_vitals', 'get_cluster_system_events', 'get_cluster_tasks', 'get_index_stats']
2026-11-30T15:04:05-0800 - couchbase.mcp.tool_registration - INFO - Disabled 9 tool(s): ['discover_tool_input_values', 'get_active_queries', 'get_bucket_config', 'get_cluster_health_snapshot', 'get_cluster_metrics', 'get_cluster_query_vitals', 'get_cluster_system_events', 'get_cluster_tasks', 'get_index_stats']
2026-11-30T15:04:05-0800 - couchbase.mcp.core.app - INFO - Registering 27 tool(s) for server 'operational' with modes (read_only_mode=True)
2026-11-30T15:04:05-0800 - couchbase.mcp.core.app - INFO - Registered 27 tool(s) for server 'operational'
2026-11-30T15:04:05-0800 - couchbase.mcp.core.app - INFO - MCP server 'operational' initialized in lazy mode for tool discovery. Modes: (read_only_mode=True)
2026-11-30T15:04:05-0800 - couchbase.mcp.core.app - INFO - Tool-call concurrency limit: 40 per process

[mcp] 4 tools: get_buckets_in_cluster, get_scopes_and_collections_in_bucket, get_collections_in_scope, get_scopes_in_bucket
[mcp] connecting to Couchbase (can take a few minutes)...
2026-11-30T15:04:05-0800 - couchbase.mcp.operational.utils.connection - INFO - Connecting to Couchbase cluster...
2026-11-30T15:04:05-0800 - couchbase_cxx_client_file_logger - INFO - replace list of bootstrap nodes with addresses from DNS SRV of "cb.b628qco2yqulpp8.cloud.couchbase.com": ["svc-da-node-007.b628qco2yqulpp8.cloud.couchbase.com:11207", "svc-da-node-006.b628qco2yqulpp8.cloud.couchbase.com:11207", "svc-da-node-008.b628qco2yqulpp8.cloud.couchbase.com:11207"]
2026-11-30T15:04:06-0800 - couchbase.mcp.operational.utils.connection - INFO - Successfully connected to Couchbase cluster
2026-11-30T15:04:06-0800 - couchbase.mcp.operational.tools.server - INFO - Found 2 bucket(s) in cluster
[mcp] connected in 1s

===== turn 1 (stop_reason: tool_use) =====
I'll explore the cluster structure for you.
[tool_use] get_buckets_in_cluster({})
[usage: 758 in / 49 out]
2026-11-30T15:04:10-0800 - couchbase.mcp.operational.tools.server - INFO - Found 2 bucket(s) in cluster

===== turn 2 (stop_reason: tool_use) =====
[tool_use] get_scopes_and_collections_in_bucket({"bucket_name":"ai"})
[tool_use] get_scopes_and_collections_in_bucket({"bucket_name":"ai-support-agent"})
[usage: 825 in / 150 out]
2026-11-30T15:04:13-0800 - couchbase.mcp.operational.utils.connection - INFO - Successfully connected to bucket: ai-support-agent
2026-11-30T15:04:13-0800 - couchbase.mcp.operational.utils.connection - INFO - Successfully connected to bucket: ai
2026-11-30T15:04:14-0800 - couchbase.mcp.operational.tools.server - INFO - Found 13 scope(s) in bucket 'ai'
2026-11-30T15:04:14-0800 - couchbase.mcp.operational.tools.server - INFO - Found 4 scope(s) in bucket 'ai-support-agent'

===== turn 3 (stop_reason: end_turn) =====
Here's the full structure of your Couchbase cluster:

## Bucket: `ai`
*13 scopes, 27 collections*

| Scope | Collections |
|---|---|
| `analytics_demo` | `agent_events` |
| `eventing_demo` | `eventing_metadata`, `derived_docs`, `source_docs` |
| `agent_activity` | `logs` |
| `agent_catalog` | `tools`, `prompts`, `metadata` |
| `agentmemory` | `memory`, `sessions`, `users` |
| `shop` | `orders` |
| `data_gen` | `reviews` |
| `support` | `tickets` |
| `evals` | `samples`, `runs` |
| `agent` | `checkpoint_writes`, `checkpoints`, `chat_history`, `memories`, `sessions` |
| `docs` | `vec_arch_lc`, `vec_arch`, `semantic_cache`, `llm_cache`, `chunks` |
| `_default` | `_default` |
| `_system` | `_query`, `_mobile` |

## Bucket: `ai-support-agent`
*4 scopes, 7 collections*

| Scope | Collections |
|---|---|
| `agent_activity` | `logs` |
| `agent_catalog` | `tools`, `prompts`, `metadata` |
| `_default` | `_default` |
| `_system` | `_query`, `_mobile` |

**Notes:**
- Both buckets share the `agent_catalog` and `agent_activity` scopes — these are the standard [Couchbase Agent Catalog](https://couchbaselabs.github.io/agent-catalog/) scopes used for storing tools/prompts and logging agent activity.
- The `ai` bucket looks like a broad sandbox covering RAG (`docs` with vector and cache collections), agent state (`agent` with LangGraph-style checkpoints), long-term memory (`agentmemory`), evaluations (`evals`), plus demo data for analytics, eventing, shop, support, and data generation.
- `_default` and `_system` are built-in scopes present in every bucket.
[usage: 1348 in / 715 out]
2026-11-30T15:04:22-0800 - couchbase.metrics - INFO - {"meta":{"emit_interval_s":600.0},"operations":{"management":{"manager_buckets_get_all_buckets":{"total_count":2,"percentiles_us":{"50.0":551935,"90.0":588287,"99.0":588287,"99.9":588287,"100.0":588287}},"manager_collections_get_all_scopes":{"total_count":2,"percentiles_us":{"50.0":452607,"90.0":453375,"99.0":453375,"99.9":453375,"100.0":453375}}}}}
2026-11-30T15:04:22-0800 - couchbase.mcp.core.app - INFO - Closing MCP server
```

### Context Management

Context window: 1m tokens.
Management, stay in window without losing what matters.

Input to every single API call.

Context: system prompt, message history, tools, files and skills, thinking blocks.

Design Pattern:
1. Just in time (agent needs now, pull more later with tools)

e.g. doesn't get the entire building code book stuffed into its system prompt — it calls a lookup_building_code tool when it needs a specific section.

**API:**

2. Compaction (input over target threshold: convo runs long, summarize older turns into a single block)
3. Prompt Caching (system prompt, tool def, long doc: reuses across calls at a fraction of the cost)
4. Memory (reads/writes, you implement storage backend: file system, db -> user preferences, decisions last week)

Production apps will likely use all 4 at once.

Context is not free, nor infinite.

### Managed Agents

**Best fit:** Long-running, sandboxed, or background work

It runs the familiar agent loop — reason, call a tool, read the result, repeat — inside an isolated container with file system access, bash execution, and web search.
Hosted on Anthropic's infrastructure.

- **Agents** — definitions with specific tools, personas, and capabilities
- **Sessions** — individual runs you fire off from your own application
- **Environments** — sandboxes with the right packages and network controls
- **Tools** — including custom tools on your back end
- **MCP** — connections to services like Slack and Asana
- **Memory** — a store the agent reads before starting and writes to when done
- **Outcomes** — rubrics and graders that define and check what done looks like
- **Multi-agent coordination** — coordinators delegating to specialists

Events over an event stream.

Create an agent, create an environment, create a session, send events in and stream events out.
Agent (model, system prompt, toolset) is reusable across runs; the session is a single run; events are how everything flows.

### Building with Claude Code

The built-in Claude API skill loads automatically when Claude Code detects the TypeScript SDK, or you can invoke it with `/claude-api`.

```text
/claude-api
/plugin marketplace add anthropics/skills
```

A good prompt does three things:

1. It names the file you want changed.
2. It names the pattern you want used.
3. It names the end state you expect.

## Claude Code 101

- `/context` - Claude's working memory
- Default changed: asking for permission, and now running auto

Unlike claude.ai, claude code has direct access to your files, terminal and codebase.
No copying and pasting code back and forth.

context window, claude finds strategic ways to locate answers withing codebase without loading the entire thing into context.

### How It Works

agentic loop
prompt, gather context, takes action, verifies results, done.

no, runs loop again.

can interrupt, steer throughout this loop towards end goal.

tools, cc semantic search on when to call tool and get a result.

free run, mistakes are harder to catch.

Once you reach that limit, Claude Code compacts your conversation — automatically determining what it can remove or summarize to bring the context window back down to a usable size.

If you want to stay on the cutting edge, the terminal is your best bet — features ship there first

`shift + tab` to cycle to plan mode
In plan mode, Claude can't edit files.
Can only read and run shell commands to explore.

This is the best place to course correct before any code is written.

When writing a plan, define success criteria and be explicit.

If Claude runs into the same issues, ask it to save the solution to its CLAUDE.md file.

Before committing code, run `/code-reviewer`

Explore, Plan, Code, Commit workflow.

### Context Management

`/context`

```text
⛀ ⛁ ⛀ ⛀ ⛀   Opus 5.5
⛀ ⛀ ⛶ ⛶ ⛶   claude-opus-5-5
⛶ ⛶ ⛶ ⛶ ⛶   34.1k/1m tokens (3%)
⛶ ⛶ ⛶ ⛶ ⛶
⛶ ⛶ ⛶ ⛶ ⛶   Estimated tokens by category
⛶ ⛶ ⛶ ⛶ ⛶   ⛁ System prompt: 3.2k (0.3%)
⛶ ⛶ ⛶ ⛶ ⛶   ⛁ System tools: 17k (2%)
⛶ ⛶ ⛶ ⛶ ⛶   ⛁ MCP tools: 696 (0.1%)
⛶ ⛶ ⛶ ⛶ ⛶   ⛁ MCP server instructions: 2.1k (0.2%)
⛶ ⛶ ⛶ ⛝ ⛝   ⛁ Memory files: 1k (0.1%)
            ⛁ Skills: 10k (1%)
            ⛁ Messages: 10 (<0.1%)
            ⛶ Free space: 932.9k (93%)
            ⛝ Autocompact buffer: 33k (3%)

Auto-compact window:  1m tokens

128 MCP tools (loaded on-demand) · 3 memory files ·
105 skills
/context all to expand
```

Compaction: can lose details from previous conversations.
- `/compact`
- `/autocompact`

new session with empty context
- `/clear`

Without explicit prompts, claude ends up using more context to try and figure out what you mean.

Use `/compact` when you're working on a specific feature and running up against the context limit but need to continue.
Keeping the context relevant to your current feature is important.

Use `/clear` when you want to start a new feature. You don't want the previous conversation to introduce bias into something new.

- `/diff` before and after of a change
- `/rewind` restore earlier code

One limit worth knowing: files changed by shell commands Claude ran, such as a package install, aren't rolled back

`/code-review` is that second reviewer: it reviews the change in a clean context, with none of your session's history, and reports what it finds

- `/code-review low` reports only the findings it's most confident about.
- `/code-review high` casts a wider net and may include findings it's less sure of.
The level you type is remembered for later reviews until you type a different one.

Post code review, decide what to do with each finding. Helps to categorize:
1. **Fix now.** This is a real problem, it matters, and it must be fixed.
   e.g. Fix the first finding: don't skip the empty-email test and restore the original assertion. Then run the tests and show me the output.

2. **Ask why.** This is the pile for findings you can't quite verify or that seem off. It's possible for reviewers that are reading code changes cold to also miss things.
   e.g. You reported that isValidEmail doesn't trim spaces, but line 4 calls trim(). Check again and tell me whether the finding stands.

3. **Leave it.** This is a real problem but small or inconsequential. These can often be batched into a group of fixes that you'll cover in one future session.

### Claude MD

Persistent memory about your project.
Onboarding script for codebase.

`/init`
Will start one based on current codebase.

You do share this in version control.
- Project (root)
- User (in config folder/just for you/personal preferences)

Docs e.g. `@docs/database.md`
To reference docs in CLAUDE.md

Example:

```markdown
 Project

This is a Next.js 15 app using the App Router, Tailwind, and Drizzle ORM.

 Commands
- Dev server: `pnpm dev`
- Run tests: `pnpm test`
- Lint: `pnpm lint`

 Code Style
- Use 2-space indentation
- Prefer named exports
- All API routes go in app/api/
- Use server actions instead of API routes where possible
```

Start without one and run `/init` when codebase is ready.

### Subagents

Specialized assistants that claude code can delegate tasks too.
Each subagent runs in its own conversation window.
Returns to main thread, intermediate work stays isolated.

- custom system prompt
- task description (written by parent agent)

- subagent works auto
- don't appear in main convo
- only summary
- then discarded

- general purpose sub agent
- explore
- plan
- create own

example:

> Create a code-reviewer subagent in `.claude/agents/` that reviews code for bugs and readability. Make it read-only.

A subagent in `.claude/agents/` works in the current project, and one in `~/.claude/agents/` works in all your projects

```text
❯ use the code-reviewer agent to review code examples
The code-reviewer agent is now reviewing everything in code-examples/. I'll post its findings here when it finishes.
```

- Persistent memory lets your subagent retain memory across conversations. This is great if you're using it consistently on the same projects.
- Preload skills into subagents by adding the skills key and listing skills by name. Note that unlike skills in your main conversation, the entire skill is loaded into context here.

### Skills

`.claude/skills`
preferences, doc format, how you like code explained

### MCP

A lot of your context lives outside your codebase — in databases, productivity apps, or public repositories.
`/mcp`
- manage mcp servers
- add tool defs to context window
- even when not using them, eats into available context

disable servers not actively using.

`claude mcp add`
- HTTP servers are for remote services. These are hosted by the service provider and connect over the network.
- Stdio servers are for local processes that run on your machine.

### Hooks

run cmds at diff points in claude code's lifecycle
hooks are deterministic, always run

- auto formatting after file edits
- blocking dangerous ops
- sending notifications when tasks are finished

`settings.json`

- `PreToolUse` — runs before a tool call
- `PostToolUse` — runs after a tool call completes
- `UserPromptSubmit` — runs when you submit a prompt, before Claude processes it
- `Stop` — runs when Claude finishes responding
- `Notification` — runs when Claude sends a notification

[hooks reference](https://code.claude.com/docs/en/hooks)

- Exit code 0 — proceed normally.
- Exit code 2 — block the action. The stderr message gets fed back to Claude as feedback so it knows why it was blocked and can adjust.
- Any other exit code — a non-blocking error that gets shown to you but doesn't stop anything.

Use the `CLAUDE_PROJECT_DIR` environment variable in your commands to reference scripts stored in your project, so they work regardless of Claude's current working directory

## Claude Code in Action

Steering long sessions.
- Scope in Plan mode
- Actually read the plan...
- Revise it

Then steer
- `/compact` + add in changes you want
- `/rewind`

Anything you write after the command shapes what the summary keeps. Example: `/compact Focus on the --version flag implementation`

more autonomous
- `/goal` - sets a completion condition
  e.g. `/goal all tests in src/billing pass, and the type checker reports zero errors`
- `/goal clear` to cancel it
- `/loop` - prompt on interval, act when state changes
  esc to stop

worktrees
- ind file trees
- `.worktreeinclude`

Long sessions: refactoring across a dozen files or building out a new feature can take hours.

Goal: a fast evaluator confirms if the conditions are met before Claude stops.

The evaluator only reads the transcript. So your condition has to be checkable from the output Claude actually produces, like the results of a test run.

When you're running multiple agents on the same codebase, two Claude sessions fighting over the same files leads to conflicts. Each one gets its own independent file tree.

Open one terminal per task:

```bash
claude --worktree scan-flow     # or: claude -w scan-flow
claude --worktree order-flow
claude -w                        # no name: Claude picks one
```

- Each one creates `.claude/worktrees/<name>/` on a new branch and starts Claude inside it.

### CLAUDE.md That Follows

longer it gets, the harder it is to follow

never push to main
should be in a hook instead

- Important
- You must

Raises priority but use sparingly

Treat claude.md like prod code
Can't justify a line, remove it

can use imports

```text
@.claude/conventions/code-style.md
@.claude/conventions/testing.md
@.claude/conventions/workflow.md
```

rules:
NO! Vague: "Follow best practices for API routes."

YES! Specific: "Put new API routes in src/api/handlers, one per file."

NO! Leaves it open: "Don't use default exports." Okay, but then what?

YES! Closes it: "Use named exports, not default exports."

### Verification Skills

Keep SKILL.md lean
and reference.md more comprehensive

Put scripts in the folder too. Claude executes them rather than loading their contents into context. That means a skill can carry its own tooling, like a check.sh that runs all the gates.

### Permission Modes

- Manual reads only, without prompting. Everything else asks first.
- Accept edits runs reads, file edits, and common file system bash commands without asking. This is for iterating on code that you review after the fact.
- Plan researches and proposes changes without editing anything. Reads run freely, and when auto mode is available, auto's classifier reviews the commands Claude runs to explore and lets the approved ones run without a prompt.
- Auto accepts everything, with a separate classifier model reviewing most actions before they run.
- Don't ask allows file reads inside your working directories and pre-approved tools. Anything that would prompt is auto-denied.
- Bypass permissions skips all checks. This is the equivalent of the dangerously-skip-permissions flag. Only run it inside an isolated container or virtual machine.

auto mode classifier does not prevent bad code but blocks:
- Production deploys and migrations
- Force pushing, or piping downloaded code straight into a shell
- Sending sensitive data to external endpoints
- Irreversibly destroying files that existed before the session

Guardrails are constantly being developed.

### Hooks

`PreToolUse` is where the real power is, because it can block a tool call before it runs. The way you talk back to Claude is by printing JSON and exiting zero. The key field is `permissionDecision`, and it takes one of three values:

- `allow` — let the call through
- `deny` — stop the call
- `ask` — hand it back to the user to decide

There's technically a fourth value, defer, but it only applies to non-interactive -p runs where a calling process pauses the tool and resumes it later.

### Scheduled Tasks and Headless

cloud scheduled tasks (formerly called routines)

`/schedule`
- max hourly

run on anthropic infra

- A cron schedule, like every morning at 9am.
- An HTTP POST to its API endpoint, so your own code can kick it off
- A GitHub event, like a new pull request landing.

headless mode and the Agent SDK, which run Claude Code from your own code

```bash
claude -p "summarize the changes in this diff"
```

### GH Actions and Code Review

PR - managed code review (teams)

`/install-github-app`

### Unsupervised Runs

- tests are key
- stop hook - no test failure

subagent code-review post unsupervised run good too

### Plugins

`/plugin install`
only from sources you truly trust

skills, subagents, hooks, mcp config --> plugin you can share

Auto will now compact near 400k tokens instead of 1M.

## MCP

Client --> Server (tools, resources, prompts), Server (tools, resources, prompts)

Service providers release official MCP servers but anyone can make unofficial ones.
How it is it different from calling API directly (have to author the tool ourselves as a developer)

Function and tool schema is done for you.

MCP client agnostic
Same machine as MCP client (common) stdio

- can use HTTP
- websockets
- other techniques

comm by exchanging messages
defined in MCP spec on messages that are allowed
e.g. list tools request, result
call tool request, result

client session - connection to client server
The client is what allows our application code to communicate with the MCP server and access its functionality.

- Your application uses the client to get available tools
- These tools are sent to Claude along with your question
- Claude decides to use the `read_doc_contents` tool
- Your application uses the client to execute that tool
- The result is returned to Claude, who then responds to you

Resources allow MCP Server to expose some data to the Client

One resource for each distinct read operation

## Agent Skills

- Coding standards
- PR review feedback structure
- Commit message
- Skill MD teaches Claude how to do something once, dynamically applied

can you review this PR --> checks skill descriptions (pr-review-skill description: when reviewing PRs, do X)

- CLAUDE.md loads into every conversation
- Skills load on demand when they match request (only the relevant skill in context window)

Work best for specialized knowledge for specific tasks

same thing to claude repeatedly, that is a skill waiting to be written

example:

```yaml
---
name: pr-review
description: Reviews pull requests for code quality. Use when reviewing PRs or checking code changes.
---
```

add metadata fields
[agent skills.io open standard](https://agentskills.io/specification)

description max 1024 chars

```yaml
allowed-tools: Read, Grep, Glob, Bash
model: haiku
```

good description:
- what does this skill do
- when should Claude use it

- 2000 line text file
- essential instructions skill.md
- other detail, only when needed: references, assets, scripts
- link to supporting files See [architecture-guide.md](references/architecture-guide.md)

skill.md under 500 lines

name up to 64 chars

`disallowed-tools:`
which removes the tools you list from the set Claude can use.

likely more important now auto is default and tools don't require constant approval
better to know the disallowed-tools!

- `scripts/` — Executable code
- `references/` — Additional documentation
- `assets/` — Images, templates, or other data files

Scripts in your skill directory can run without loading their contents into context. The script executes and only the output consumes tokens. The key instruction to include in your SKILL.md is to tell Claude to run the script, not read it.

This is particularly useful for:

- Environment validation
- Data transformations that need to be consistent
- Operations that are more reliable as tested code than generated code

### Sharing Skills

More valuable when shared across a team, organization.
Standardising code review.

- commit to repo, clone, get skills auto
- plugin - extend cc with custom func, designed to be shared
- `/fastapi-plugin`

- admins can deploy skills
- ent skills
- override personal project, plugin skills
- mandatory standards, security requirements

sub-agents don't see skills
have to explicitly list them

Managed settings also control plugins. For example, `strictKnownMarketplaces` limits which marketplaces people can add and install plugins from.

```json
"strictKnownMarketplaces": [
  {
    "source": "github",
    "repo": "acme-corp/approved-plugins"
  },
  {
    "source": "url",
    "url": "https://plugins.example.com/marketplace.json"
  }
]
```

### Troubleshooting Skills

- skill does not trigger
- does not load
- fails at runtime

fixes are easy
agent skills verifier command

```bash
uv sync
skills-ref validate
```

## Delivery Methodology

Before scoping a pilot, you need to determine if the use case produces structural change or marginal improvement. This distinction helps to decide if there is ROI in 30 days.

- Marginal - does the same work faster.
- Structural - the unit of work shifts, task that required a team of four and six weeks now requires 2 devs and 2 weeks.

mode 1 - 2 day training activation, code 101 and admin setup
30-45 day program, pre KO, use case def, midpoint check, close with champion, results and ROI data.

3 patterns -> structural gains:
1. code modernization
2. new feature build
3. code migration

four criteria = pilot worthy
1. volume - task frequency enough for meaningful data in 30 days.
2. complexity - if it takes a senior engineer three weeks, there's a structural gain opp.
3. measurability - have to be able to measure it before the pilot even starts.
4. dev readiness - team is willing to change workflow, not test a tool.

### Pilot Design

Define use case precisely: Java to Spring Boot migration of the auth service module.
Task cycles (ticket to merge) 2x cycles is usually roughly 25-30 days.
If a new use case emerges, log it for Phase 2 and keep the scope tight.

Same as POCs, success criteria must exist before the pilot starts.
- **Baseline Metric**: PR cycle time, task hours, migration velocity.
- **Target Threshold/WIN**: 25% reduction in PR cycle time.
- **Measurement Method**: how to capture data, git, JIRA, PR analytics.
- **Target Date**: by Dec 12 10am PST.


### ROI

Example:
1. Developer Productivity:
New feature development time, prototyping velocity, suggested code acceptance rate.
Captured from PR analytics, JIRA, or sprint data.

2. Code Quality
First-pass review success rate, security fix velocity, code coverage changes.
Captured from PR review data and static analysis tools.

3. Usage & Adoption
Daily/weekly active users, % using Claude Code after 30 days, hours in tool.
Captured from Claude usage analytics.

4. Sentiment & Culture
Developer NPS, qualitative feedback, other-team interest.
Captured from short surveys (3–5 questions).

What is the headline metric?
Choose one from these four that most directly refelects the pilot's use case:
e.g. For a migration pilot, this is PR cycle time.
Convert metric to business language:
“PR cycle time dropped 34%” becomes “engineering team can ship the equivalent of 1.4x the features in the same sprint.”
