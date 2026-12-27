# Contributing

The app and the runner need Node.js 22.18 or later. The checks need 22.22.2 or later, because two packages used only for tests ask for it. Run this before you open a pull request:

```
npm run check
```

It checks types and module boundaries, tests the packages, the app and the local runner, then builds the app. GitHub runs the same command.

For interface changes, run the browser tests against that build. Install Chromium once with Playwright.

```sh
npx playwright install --only-shell chromium
npm run test:browser
```

Each test opens a fresh browser profile. The tests serve `apps/web/dist` on loopback and block requests to other sites. Run `npm run build` again after editing the app.

## Boundary rules

- `contracts` imports nothing. `providers` and `studio-core` import only `contracts`. `ui-theme` imports none of our packages. `apps/web` may use all four. `npm run check:boundaries` checks this.
- Import another package by its name, such as `@openheygen/contracts`, never by a path into its files.
- Vendor names belong only in `packages/providers` and `apps/runner`. Pages and core code work with any source.
- `apps/runner` is plain JavaScript with no npm packages and does not import the others. It meets the page only through its web protocol.
- Changing `contracts` affects every module. Open an issue first.

## Finish a stub

The interface is complete, but many buttons have no working part yet. Pressing one opens a "Not built yet" window that says what is missing. [docs/todo.md](docs/todo.md) lists them all.

1. Pick one from the list and open an issue, so nobody does it twice.
2. Build the part in the file named under "Start in". Keep the button where it is.
3. Replace `StubButton` or `useStub()` with the real action, and remove the entry from `apps/web/src/stubs`.
4. Run `npm run stubs` to update the list.

To see every unfinished part on a page, turn on "Mark unfinished parts" in the menu at the bottom of the left bar.

To leave something unfinished yourself, add an entry to the matching file in `apps/web/src/stubs`. Say what it needs. `npm run check` fails if an entry is not used or the list is out of date.

## Fill an app slot

Some apps have a finished page with an empty space for the tool itself.

1. Create `apps/web/src/modules/<page>/index.tsx` with a default export that takes no props. Its inside is yours to design.
2. Set `Module` for that page in `apps/web/src/modules/registry.ts`, and remove its stub.

## Add an AI provider

1. Create `packages/providers/src/adapters/<name>.ts` and export a `ProviderAdapter`. Use the helpers in `http.ts`.
2. Fill in the manifest honestly. `dataSent` must say what leaves the browser, and `worksInBrowser` must be false if the service refuses calls from web pages.
3. Turn every failure into a `ProviderError` that says how to fix it. `check` must never start paid work.
   If its limits depend on the user's own setup, add `prepare` to read them before a script is split.
4. Protect paid work. Send it with `submit()` from `http.ts`, which records it in `ctx.job` first. If the service gives a job number, pass it to `ctx.job.accepted()`, and collect that job when `ctx.job.resume` is set.
   Set `usesMotion` if the model ignores movement directions, and `notices` if a licence must be shown.
5. Add one line in `packages/providers/src/index.ts`.
6. Test it in `packages/providers/test` with made-up replies, including a lost connection after sending. Never call a real service or commit a key. Update the lists in `contract.test.ts`.

The settings page builds its form from the manifest, so it needs no change.

## Add a page

1. Create `apps/web/src/pages/<name>.tsx` with a default export.
2. Add one line in `apps/web/src/features.ts`. This gives it an address and a menu entry.
3. Get storage, settings and AI sources from `useApp()`.

## Add an editor tool

1. Create `apps/web/src/editor/panels/<name>.tsx` with a default export that takes no props.
2. Add one line in `apps/web/src/editor/tools.ts`.
3. Read and change the project through `useEditor()`, so undo and autosave keep working.

## Add a runner plugin

1. Copy a folder from `apps/runner/examples` to `apps/runner/plugins.local`.
2. Fill in `plugin.json`, including the licence of the code and of the model files, with the page where you read them.
3. Start the runner and try it. The [runner guide](apps/runner/README.md) lists every field.

To share a plugin, add it to `apps/runner/examples`, and say what you tested it on. Do not add model files to the repository.

## Every change

- Show only what is real: no sample people, invented numbers or made-up results. The public page at `#/` may promise only what works today. A button without a working part is a [marked stub](#finish-a-stub), never a silent one.
- Write short, plain text in sentence case. An error says what happened and how to fix it.
- Use the theme tokens. Check light and dark, keyboard use, and widths of 320, 390 and 1440 pixels.
- After changing a dependency, run `npm run notices` to update the third-party notices.
- Use only code, artwork and wording that you made or may share under Apache 2.0.
