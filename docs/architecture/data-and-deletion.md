# Data and deletion

## Where data lives today

Everything is in the browser, in a database called IndexedDB. Each web address has its own. `localhost` and `127.0.0.1` count as different addresses.

| Data | Where | Notes |
|---|---|---|
| Projects, templates in use, brand kits | IndexedDB | Saved as you type |
| Photos, recordings, music, generated voices and scenes, exports | IndexedDB | A generated file remembers its project |
| Consent answers | With the photo or recording they are about | Never included in a project file |
| Paid work not collected yet | IndexedDB | A job number and the source. No script, photo or key |
| Keys and tokens | This tab, or this device if you ask | Readable by other pages on the same address |
| Settings, folder names, glossary, liked voices | Browser storage | |

The browser can delete all of this, for example when space runs low or when you clear site data. Export a project file to keep a copy.

## What deleting covers

| You delete | Removed here | Not removed |
|---|---|---|
| A project, from the page or the studio | Nothing yet. It moves to the trash and can be restored. The trash is never emptied by itself | |
| A project in the trash, for ever | Its voices and scenes, including earlier versions | Files that another project uses. Finished exports |
| An avatar | The photo, if nothing else uses it | Scenes already made with it |
| Everything, in AI sources | Keys, projects, files, consent answers, job records, folders, glossary, liked voices, settings | |

**Copies at an online source stay there.** ImagineArt keeps uploads until you delete them in your account. The app asks fal to delete files after one day, but cannot check that it did.

## Plan

- `files` counts who uses each file. Deleting something removes a use, and a file goes when no uses are left. Today the app searches every project instead, which gets slower as the library grows.
- `people` owns a person's consent, looks and voices. Withdrawing consent then blocks or deletes everything made from them in one step, and lists what was sent to which source.
- On a server, every record carries its workspace from the first day.
- A project has one home, the browser or the runner. You move it with a project file. There is no automatic syncing.

Four changes to the stored data prepare this. Each one needs a database step in `packages/studio-core/src/store.ts` or a project step in `project.ts`:

1. **Person.** A record with a name. Avatars, cloned voices and recordings point to it, and it has one consent answer for each kind of use.
2. **Voice by reference.** A scene names one of your voices instead of a source and its number, so changing the source is one action and not an edit in every scene.
3. **Takes on their own.** Finished takes move out of the project, so that a scene that finishes in the background never competes with your typing.
4. **Counted files.** Each file knows who uses it and what it was made from. It is removed only after a waiting time, and never while a job needs it.

On a server, finishing a job is one step: the file is written under the job's number, then the result, the cost and the message to other modules are stored together. After a crash, a half-finished step is completed at the next start.
