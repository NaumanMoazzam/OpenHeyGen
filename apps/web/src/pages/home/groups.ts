const DAY = 86_400_000;
/** Splits a list that is sorted newest first: today, the 30 days before it, then one group per month. */
export function groupByDate<T extends { updatedAt: number }>(items: T[], now = Date.now()): Array<{ title: string; items: T[] }> {
  const today = new Date(now).setHours(0, 0, 0, 0); const out: Array<{ title: string; items: T[] }> = [];
  for (const item of items) {
    const at = new Date(item.updatedAt);
    const title = item.updatedAt >= today ? 'Today' : item.updatedAt >= today - 30 * DAY ? 'Previous 30 days'
      : at.toLocaleDateString('en', at.getFullYear() === new Date(now).getFullYear() ? { month: 'long' } : { month: 'long', year: 'numeric' });
    const last = out.at(-1);
    if (last?.title === title) last.items.push(item); else out.push({ title, items: [item] });
  }
  return out;
}
