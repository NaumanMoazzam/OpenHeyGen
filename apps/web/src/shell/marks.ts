/** Outlines every unfinished part, for contributors. The outline itself is in stubs.css. */
const MARKS = 'ov.marks';
export const marksOn = () => localStorage.getItem(MARKS) === '1';
export const showMarks = (on: boolean) => { document.documentElement.toggleAttribute('data-show-stubs', on); };
export function setMarks(on: boolean): void { localStorage.setItem(MARKS, on ? '1' : '0'); showMarks(on); }
