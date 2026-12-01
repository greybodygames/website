import { andromedaDocsDirectory } from '@/lib/profiles';
import { andromedaDocsConfig, createAndromedaDocsCollection } from '@/source.andromeda-docs.shared';

export const docs = createAndromedaDocsCollection(andromedaDocsDirectory('build'));
export default andromedaDocsConfig;
