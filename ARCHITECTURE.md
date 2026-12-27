# OpenHeyGen architecture

Last checked against the code on 2026-12-27. The name is set in `packages/ui-theme/src/brand.ts`.

Three words describe status in every document here:

- **works**: in this repository and covered by tests. No online service has been tried with a real account yet.
- **in progress**: partly built.
- **plan**: does not exist.

## 1. The idea

You give OpenHeyGen a script and a photo, and it gives you a talking video. It is two programs that share the same rules:

- A **web app** made only of static files. It runs on GitHub Pages and calls AI services straight from the browser, with the user's own keys.
- An optional **local runner** on the user's computer, for what a web page cannot do, such as running AI models.

Every AI step can use a local model, ImagineArt or another service. The rest of the product does not know which one did the work.

The screen layout follows patterns that people know from commercial avatar studios. The code, artwork, wording and templates here are our own.

## 2. Modules, and what "like microservices" means here

A **module** has one job, its own data, a written contract and tests that run it alone. A **contract** is the exact list of what it accepts and returns.

A module is not automatically a network server. Splitting everything into servers adds slow calls, half-finished failures and harder debugging. So every module is **built and tested alone**, and becomes a separate process only when it needs to:

| Separate process | Same process |
|---|---|
| It needs its own Python or GPU driver versions | It is only a different feature |
| A crash or a full GPU must not stop the app | It might grow one day |
| The code comes from someone else | It takes part in the same user action |
| It holds a GPU or a live call open | Splitting it would only add a network call |

Nobody can promise tidy code at a billion lines. What we can measure is this: **changing one module should cost the same however big the rest becomes.** To change a module, you should need only its own folder and the contracts it uses.

### Rules

1. **Contract first.** Write the contract and a fake version, then the real code.
2. **One owner per fact.** Only the owning module changes its data.
3. **Ask for a stage, never a company.** Product code says "talking photo", not a brand name.
4. **No private doors.** Our own models and ImagineArt use the same contract as an outsider's plugin.
5. **Never change cost or privacy silently.** Local work never moves to a paid or online service by itself, and a script goes only to the voice source the user chose.
6. **Treat a video like a build.** If nothing changed in a scene, its finished file is used again.
7. **Never pay twice without asking.** See section 6.

## 3. What exists today

| Folder | Its one job | May import | Status |
|---|---|---|---|
| `packages/contracts` | Shared types and error codes | Nothing | works |
| `packages/providers` | One adapter for each AI source. The only place in the web app that knows company names | `contracts` | works |
| `packages/studio-core` | Storage, generation, captions, drawing, export. No interface code | `contracts` | works |
| `packages/ui-theme` | Name, colours, type, basic controls | React, icons, fonts | works |
| `apps/web` | Pages and the editor | The four packages | works |
| `apps/runner` | Serves the app and runs local models | Node only | works |

`npm run check:boundaries` fails if a module imports something it may not, reaches into another module's private files, or names a company where it should not. A new folder without rules also fails.

Adding a page, an editor tool, an AI source or a local model is one new file or folder plus one line in a list. [CONTRIBUTING.md](CONTRIBUTING.md) has the steps.

## 4. The full module map

Most of these are folders inside `studio-core` today. A folder becomes a package when it gets its own owner, release or outside user. Until then, splitting it adds work and no benefit.

```mermaid
flowchart TD
  L4["Apps: web, runner, command line"]
  L3["Product: projects, people, templates, brand, video, translation, live"]
  L2["AI and media: provider adapters, local models, media tools, AI label"]
  L1["Platform: jobs, files, keys, routing, usage, accounts, event log, webhooks"]
  L0["Contracts"]
  L4 --> L3
  L4 --> L2
  L3 --> L1
  L2 --> L1
  L1 --> L0
```

- Imports go down only. Product and AI modules never import each other. The app connects them when it starts.
- A call inside one layer is allowed only if the module lists it under `may_use`. Circles are never allowed.
- Inside the product layer the order is: consent, then avatars, voices and brand, then projects and captions, then templates, video and exports, then translation and live. A lower module tells a higher one something only through an event.
- Platform and AI modules must not know about scenes or templates. That lets other products reuse them (section 9).

| Module | Its one job | Data it owns | Status |
|---|---|---|---|
| **Platform** | | | |
| `jobs` | Follow long work, collect it after an interruption | Job records | works for paid scenes; the general version is a plan |
| `files` | Store media, count who uses each file, delete it | Media, references | in progress: storage and clean-up work |
| `keys` | Hold keys and tokens | Keys | works in the browser |
| `routing` | Remember which source does each stage, and what spending was approved | Choices, approvals | works for choices; approvals are a plan |
| `usage` | Record units, cost and what was sent out | Ledger | plan |
| `accounts` | People, workspaces, roles | Those records | plan |
| `event-log` | Tell our own modules that something happened | Events | plan |
| `webhooks` | Send signed messages to other people's servers | Deliveries | plan |
| `gpu-scheduler` | Decide which local model is loaded | GPU bookings | in progress: one GPU job at a time |
| **AI and media** | | | |
| `provider-*` | Translate one service to our contract | Nothing | works |
| `worker-*` | Run one local model | Its weights | plugin system works; no tested face model yet |
| `media` | Draw, mix, export | Temporary files | works in the browser |
| `label` | Mark videos as AI-made | Nothing | visible label works; signed metadata is a plan |
| `safety` | Allow, review or block content | Decisions | plan |
| **Product** | | | |
| `projects` | Scenes, script, undo, saving | Project document | works |
| `people` | A person's consent, looks and voices, kept together | Those records | in progress: photos and recordings have consent, but are stored separately |
| `templates`, `brand` | Reusable layouts; colours and logos | Their own | works |
| `video` | Turn a project into scenes, then a file | Finished takes | works |
| `translation` | Turn a video into another language | Segments, corrections | in progress: translates scripts, not finished videos |
| `live` | Run a live avatar | Sessions | plan |

**Why one `people` module.** Consent belongs to a person, not to a file. If looks and voices had separate consent records, deleting a person or withdrawing permission could miss one.

**To separate before reuse:** the project document lives in `contracts` today. It belongs to `projects`. Until it moves, another product would inherit our idea of a scene. `ProviderError` should then be recognised by its `code` instead of its class, so that adapters can ship as their own packages.

## 5. AI sources

The user picks a source for each **stage**: voice, talking photo, script, translation and image.

| Choice | Meaning | Needs the runner? |
|---|---|---|
| Local | A model on your own computer | Yes |
| ImagineArt | Your ImagineArt key | No |
| Another service | Your key for ElevenLabs, OpenAI or fal | No |
| Your own server | Any server with an OpenAI-style interface, over https or on this computer | No, if it accepts browser calls |

- **Limits come from the source itself**, such as "1 to 60 seconds" or "speeds from 0.7 to 1.2". Screens read them and never check a company name.
- **Before anything is sent**, one panel shows each source, what leaves the browser, and the price. An unknown price is shown as unknown, never as zero.
- **Nothing falls back by itself.** If a source fails, the user sees why and chooses.
- **Long scripts are split** at sentence ends to fit the source. Each part starts from the same photo, so a small jump is likely. How visible that is has not been tested.

ImagineArt makes the talking photo and images. Its public API has no voices, so a script also needs a voice source, or a recording. One fal key covers voice and talking photo.

The full list with prices and limits is in [stages and providers](docs/architecture/stages-and-providers.md).

## 6. Paid work

Each scene has a **fingerprint** made from everything that changes its voice or face.

| You change | What runs again |
|---|---|
| A word in scene 3 | Voice and face of scene 3 |
| A title, colour, caption or the music | Nothing. Export again |
| Movement directions, with a source that ignores them | Nothing |
| "Make again" | That scene. Later changes build on the new version |

A paid step is recorded in the browser **before** it is sent. What happens after an interruption depends on what the source allows:

| Kind of source | After a lost connection, a reload or a closed tab |
|---|---|
| **Resumable.** It gives a job number: ImagineArt, fal, the local runner | The next try collects the same job |
| **Listable.** It has no number for us, but shows past jobs | plan: look there first |
| **One-shot.** It answers in a single reply: ElevenLabs, OpenAI-style voices | The app says it may already be charged, and asks before sending again |

If the connection fails in the moment between sending a job and getting its number, a resumable source is treated as one-shot. This prevents silent double payment. It is not a guarantee: a service can still charge for work that failed, and the user can choose to send again.

Pictures made from a description are not tracked this way yet. If one is interrupted, the app warns that it may be charged.

## 7. Three flows

**Script and photo to video** (works, with a still photo or a connected source)

```text
photo + consent -> script -> sources, privacy and price -> user approves
each scene:  voice -> split if too long -> talking photo -> save
all scenes:  text, captions, music, AI label -> export
```

**Translate a finished video** (plan)

```text
video -> confirm rights -> split voice from music -> speech to text, who spoke
  -> translate -> WAIT for a person to correct the text
  -> new voice for each speaker -> fit the timing -> optional lip-sync -> mix
```

**Live avatar** (plan, runner only)

```text
browser <-- live call --> media server <--> session <--> avatar model holding a GPU
```

Drawing reads a neutral list of layers, times and sounds. Today that is a function that paints one frame, used by the canvas, the preview and the export, so they always match. The plan is to write it as a **render plan** document, so that the runner can produce the same video with ffmpeg.

## 8. How modules talk

| Need | Method |
|---|---|
| A quick question | A normal function call through the module's `index.ts` |
| Long or paid work | A **job**: submit, get a number, follow it, collect the result |
| "Something happened" | An event. It may arrive twice, so handling it twice must be safe |
| Media | A file number, never raw bytes inside a message |
| Runner to local model | A command, or HTTP to a separate process |

Job states: `queued`, `running`, `succeeded`, `failed`, `cancelled` and `waiting`. Waiting always has a reason, such as "a person must correct this" or "not sure it was sent".

**Stages are a fixed list in code today.** For outsiders to add a kind of AI step that we did not think of, a stage must become data: a name, its inputs and its outputs. Adapters and runner plugins would then share one description file. This is the most important contract change still to make, and it comes before the plugin format is called stable.

## 9. Other open versions later

The same base can serve other products, because everything below the product layer knows nothing about avatars:

| Product type | Reuses | Adds |
|---|---|---|
| A canvas for making images and video | Contracts, adapters, jobs, files, keys, runner | Its own document and pages |
| One interface to many models, for developers | Contracts, adapters, jobs, usage, webhooks, runner | A public API and a model list |
| Camera and effect presets for video | The same, and media | Presets and its own pages |

Do not build a shared platform for these in advance. Build the second product, and move code down only when both use it.

## 10. Data, safety and limits

- Projects, photos and videos stay in the browser unless a source needs them. Details, including what deleting covers: [data and deletion](docs/architecture/data-and-deletion.md).
- Every face and every recorded voice needs a consent answer before use. Imported projects lose their answers and must be confirmed again. This is a declaration by the user. A web page cannot enforce it.
- Exports carry a visible "AI-generated" label by default.
- An open licence on code does not cover model weights. Several popular face models include parts for non-commercial use only: [safety and licences](docs/architecture/safety-and-licences.md).
- What GitHub Pages can and cannot do, and how the runner is protected: [Pages and the runner](docs/architecture/pages-and-runner.md).

## 11. Releases

Each release has one test that decides whether it is finished.

| Release | Adds | Finished when |
|---|---|---|
| **v1** (in progress) | Everything marked "works" above | A new user makes and exports a video on the hosted page with a real key, and the checks pass in Chrome, Firefox and Safari |
| v1.1 | One tested local face model | A new user with a 12 GB GPU makes a talking video by following the guide only |
| v1.2 | Render plan and ffmpeg export in the runner | The same project gives matching video from the browser and the runner |
| v2a | `people`, `files` and `jobs` as their own modules; open stages | An outsider adds a new kind of stage without changing our code |
| v2b | Translate a finished video, sound only | A two-speaker video is translated, corrected and exported |
| v2c | Lip-sync for translated video | The same video, one face per shot, with matching lips |
| v2d | Server version with accounts and enforced consent | Two workspaces cannot see each other's data in an automated test |
| Later | Live avatars, voice cloning, full-body motion, public API | Decided when v2 is in use |

**The main risks for v1**

1. No online source has been tried with a real account. Test ImagineArt and fal first.
2. The hosted page talking to the runner has not been tried in any browser.
3. Export runs in real time and needs a visible tab. Long videos are slow.
4. ImagineArt, ElevenLabs and fal advise against keys in browser code. Ask them before promoting that use.

## More detail

- [Stages and providers](docs/architecture/stages-and-providers.md)
- [Data and deletion](docs/architecture/data-and-deletion.md)
- [Safety and licences](docs/architecture/safety-and-licences.md)
- [Pages and the runner](docs/architecture/pages-and-runner.md)
- [Screen map](docs/architecture/screen-map.md)
- [Feature coverage](docs/architecture/feature-coverage.md)
