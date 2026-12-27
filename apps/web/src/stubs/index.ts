/** Every unfinished part of the app. The list in docs/todo.md is written from this. Remove an entry when its part works. */
import { apps } from './apps.ts';
import { avatar } from './avatar.ts';
import { brand } from './brand.ts';
import { frame } from './frame.ts';
import { library } from './library.ts';
import { studio } from './studio.ts';
import type { Stub } from './types.ts';

export type { Stub } from './types.ts';
export const stubAreas = { frame, studio, library, brand, avatar, apps };
export const stubs = { ...frame, ...studio, ...library, ...brand, ...avatar, ...apps };
export type StubId = keyof typeof stubs;
export const getStub = (id: StubId): Stub => stubs[id];
export const RUNS: Record<Stub['runs'], string> = { page: 'Can run in the browser', runner: 'Has to run on your own computer', account: 'Needs a service with accounts' };
