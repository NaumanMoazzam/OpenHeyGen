import { expect, test } from 'vitest';
import { speech } from './tags.ts';

test('reads the language and accent the way each source writes them', () => {
  const of = (language?: string) => speech({ id: 'v', name: 'Robin', ...(language ? { language } : {}) });
  expect(of('English (US)')).toEqual({ language: 'English', accent: 'US' });
  expect(of('pt-BR')).toEqual({ language: 'Portuguese', accent: 'Brazil' });
  expect(of('en')).toEqual({ language: 'English' });
  expect(of('32 languages')).toEqual({ language: '32 languages' });
  expect(of()).toEqual({});
});
