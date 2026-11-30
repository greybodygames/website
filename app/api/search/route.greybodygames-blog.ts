import { blog } from '@/lib/blog';
import { createFromSource } from 'fumadocs-core/search/server';

export const revalidate = false;

export const { staticGET: GET } = createFromSource(blog, {
  // https://docs.orama.com/docs/orama-js/supported-languages
  language: 'english',
});
