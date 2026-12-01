import { docs } from '@/lib/docs';
import { createFromSource } from 'fumadocs-core/search/server';

export const revalidate = false;

export const { staticGET: GET } = createFromSource(docs, {
  // https://docs.orama.com/docs/orama-js/supported-languages
  language: 'english',
});
