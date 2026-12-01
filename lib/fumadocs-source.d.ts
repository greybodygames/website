// Next points this import at the generated index for the Andromeda docs target.
declare module '@/.source/server' {
  type Config = Pick<typeof import('@/source.andromeda-docs.config'), 'docs'>;
  type Builder = import('fumadocs-mdx/runtime/server').ServerCreate<Config>;

  export const docs: Awaited<ReturnType<Builder['docs']>>;
}
