import { useApp } from '../../services.tsx';
import { download, plural } from '../common/format.ts';
import { exportTerms, MAX_GLOSSARY_BYTES, mergeTerms, parseTerms, termStore } from './terms.ts';

/** Reading and writing the glossary file, for the overview and the list. */
export function useTransfer(run: (work: () => Promise<void>) => unknown) {
  const { toast } = useApp();
  return {
    save: () => void run(async () => download(exportTerms(termStore.get()), 'glossary.json')),
    load: (file: File | undefined) => { if (file) void run(async () => {
      if (file.size > MAX_GLOSSARY_BYTES) throw new Error('This file is over 5 MB, which is too big for a glossary.');
      const { terms, added, skipped } = mergeTerms(termStore.get(), parseTerms(await file.text()));
      termStore.set(terms); toast(`Added ${plural(added, 'term')}${skipped ? `. ${plural(skipped, 'term')} you already have stayed as before` : ''}`);
    }); },
  };
}
