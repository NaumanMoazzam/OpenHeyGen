# Stages and providers

Read from public documents on 25 and 26 December 2026. Prices and limits change, so check the source before you rely on them. Nobody has run a paid job from this project yet.

## What each adapter does today

| Source | Voice | Talking photo | Script | Translation | Image | After an interruption |
|---|---|---|---|---|---|---|
| Still photo (no AI) | | The photo stays still | | | | Nothing to collect |
| Local runner | Through a plugin, or macOS voices | Through a plugin | | | | Collects the same job |
| ImagineArt | None in its public API | 1 to 60 seconds, 480p or 720p | | | Yes | Collects the same video job |
| ElevenLabs | Yes, with word timing | | | | | Asks before sending again |
| OpenAI, or a server like it | Yes | | Yes | Yes | | Asks before sending again |
| fal | 42 voices from two models | Up to 60 seconds with the default model | | | | Collects the same job |

## Prices we found

| Work | Price | Source |
|---|---|---|
| ImagineArt `imagineart-frame-1.0`, 720p | $0.036 per second in its documents, $0.035 on its marketing page. 480p is about half | [ImagineArt documents](https://docs.imagine.art/api/introduction) |
| fal `veed/fabric-1.0` | $0.08 per second at 480p, $0.15 at 720p | [fal model page](https://fal.ai/models/veed/fabric-1.0/api) |
| fal `fal-ai/kokoro/american-english` | $0.02 per 1,000 characters | [fal model page](https://fal.ai/models/fal-ai/kokoro/american-english) |
| fal `fal-ai/elevenlabs/tts/turbo-v2.5` | $0.05 per 1,000 characters | [fal model page](https://fal.ai/models/fal-ai/elevenlabs/tts/turbo-v2.5) |

One minute of talking photo at 720p is therefore about $2.16 with ImagineArt and $9.00 with fal's default model. The voice costs extra.

## Known limits

- **ImagineArt** finished files can be fetched for 166 hours, so the app copies them at once. Jobs cannot be stopped once they start.
- **fal's default model** ignores movement directions. The app says so and leaves them out.
- **OpenAI** speech models `tts-1`, `tts-1-hd` and `gpt-4o-mini-tts` are reported to shut down on 6 January 2027. Several sources agree, but we could not confirm it on OpenAI's own page. Use another voice source.
- **Replicate** refuses calls from web pages, so it would need the runner. No adapter exists.
- **Browser access.** ImagineArt, ElevenLabs, OpenAI and fal accepted a test request from a `github.io` address. ImagineArt's separate upload address could not be tested without a key.

## What an adapter must provide

The real contract is in `packages/contracts/src/provider.ts`. In short:

- A **manifest**: name, where it runs, its stages, the settings it needs, and in plain words what it is sent.
- A **check** that proves the key works without starting paid work.
- For each stage: its **limits**, an **estimate**, and the function that does the work.
- Reports to the **job log**: about to send, accepted with a job number, or nothing left to collect.
- Errors from one shared list, each with a message that says how to fix it. Keys never appear in them.

Tests use made-up replies. They never call a real service.

## Stages as data (plan, v2a)

A new kind of AI step, such as lip-sync, means changes in `contracts` and in two files of the runner today. Before that happens:

1. Describe a stage by its name, version, files, fields, result and limits. Adapters and `plugin.json` then share one format.
2. Let a source list its models, with limits, price, the date the price was read, and the date a model ends. The model and its version become part of a scene's fingerprint.
3. Give the runner one address for every stage, and let it say which version it speaks, so that a newer page can ask you to update it.

Models to try for each stage, with their licences, are in [safety and licences](safety-and-licences.md#model-licences).
