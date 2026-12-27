import type { StubList } from './types.ts';

export const library = {
  'share-project': { title: 'Share a project', will: 'Gives other people a link to a project, with a choice between watching and editing.', needs: 'A server with accounts and storage, and a rule for who may open what. Projects live only in this browser today.', runs: 'account', start: 'apps/web/src/pages/projects.tsx', instead: { label: 'Export a project file', href: '#/projects' } },
  'collections': { title: 'Collections', will: 'Puts finished videos on one page that you can show to somebody.', needs: 'A collection type in the contracts package, a place to store it, and a page that plays the list.', runs: 'page', start: 'packages/contracts/src/project.ts' },
  'share-video': { title: 'Share a video link', will: 'Gives the finished video an address that anyone with the link can open.', needs: 'A place on the web to put the file, with a way to take it down again. Until then, download the file and send it yourself.', runs: 'account', start: 'apps/web/src/pages/watch.tsx' },
  'video-comments': { title: 'Comments on a video', will: 'Lets people leave a comment at a moment in the video.', needs: 'Shared videos first, then accounts and a place to keep comments.', runs: 'account', start: 'apps/web/src/pages/watch.tsx' },
  'video-reactions': { title: 'Reactions', will: 'Lets people react to a video with one press.', needs: 'Shared videos first, then a place to keep and count reactions.', runs: 'account', start: 'apps/web/src/pages/watch.tsx' },
  'video-insights': { title: 'Insights', will: 'Shows how often a shared video was watched, and where people stopped.', needs: 'Shared videos first, then counting that does not follow people around.', runs: 'account', start: 'apps/web/src/pages/watch.tsx' },
} as const satisfies StubList;
