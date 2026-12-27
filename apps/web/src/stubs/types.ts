/** A control or page that looks finished but has no working part behind it yet. */
export interface Stub {
  /** What the person tried to do, as a short name: "Dub a video file". */
  title: string;
  /** One or two plain sentences: what this will do once it is built. */
  will: string;
  /** What a contributor has to add. Name the module, the kind of model or the missing data. */
  needs: string;
  /** Where the finished part can run. page = in the browser, runner = on the person's own computer, account = needs a service with accounts. */
  runs: 'page' | 'runner' | 'account';
  /** The file to start in. */
  start: string;
  /** Something that works today and gets close, as a link inside the app. */
  instead?: { label: string; href: string };
}
export type StubList = Record<string, Stub>;
