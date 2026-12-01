import { andromedaDocsDirectory } from '@/lib/profiles';
import { andromedaDocsConfig, createAndromedaDocsCollection } from '@/source.andromeda-docs.shared';

export const docs = createAndromedaDocsCollection(andromedaDocsDirectory('dev'));
export default andromedaDocsConfig;
