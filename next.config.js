import {
  constants,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMDX } from 'fumadocs-mdx/next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { andromedaDocsDirectory, getSiteProfile, siteId } from './lib/profiles.ts';

const websiteRoot = fileURLToPath(new URL('./', import.meta.url));
const blogTarget = 'greybodygames-blog';
const docsTarget = 'andromeda-docs';
const copyMarker = '.greybody-docs-copy';
let devDocsCopied = false;

function readSourceDirectory(websiteDir, mode) {
  const localConfig = join(websiteDir, 'docs.local.json');
  const hasLocalConfig = lstatSync(localConfig, { throwIfNoEntry: false }) !== undefined;
  if (mode === 'dev' && !hasLocalConfig) {
    throw new Error(`Create ${localConfig} from docs.local.example.json and set the ${docsTarget} docs path.`);
  }

  const configPath = hasLocalConfig ? localConfig : join(websiteDir, 'docs.prod.json');
  /** @type {Record<string, unknown> | null} */
  let mappings;
  try {
    mappings = JSON.parse(readFileSync(configPath, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`${configPath} must contain valid JSON.`, { cause: error });
    }
    throw error;
  }

  const mapping = mappings?.[docsTarget];
  if (typeof mapping !== 'string' || !mapping.trim()) {
    throw new Error(`Set the ${docsTarget} entry in ${configPath} to the Andromeda docs directory.`);
  }

  const directory = resolve(websiteDir, mapping);
  if (!statSync(join(directory, 'content', 'docs'), { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(
      `The ${docsTarget} entry in ${configPath} must point to the Andromeda docs directory. Expected content/docs under ${directory}.`,
    );
  }

  return directory;
}

function contains(directory, path) {
  const fromDirectory = relative(directory, path);
  return !isAbsolute(fromDirectory) && fromDirectory !== '..' && !fromDirectory.startsWith(`..${sep}`);
}

function removeGeneratedDirectory(directory, parentDir) {
  if (!lstatSync(directory).isDirectory() || relative(parentDir, realpathSync(directory)) !== basename(directory)) {
    throw new Error(`Expected a generated docs directory within ${parentDir}. Found ${directory}.`);
  }
  rmSync(directory, { recursive: true });
}

function isCopyable(path) {
  const item = lstatSync(path);
  return item.isDirectory() || item.isFile();
}

/**
 * @param {string} websiteDir
 * @param {'dev' | 'build'} mode
 */
function copyAndromedaDocs(websiteDir, mode) {
  const root = realpathSync(websiteDir);
  const mappedDirectory = readSourceDirectory(root, mode);
  const source = realpathSync(mappedDirectory);
  const contentPath = join(source, 'content', 'docs');
  const content = realpathSync(contentPath);
  const publicPath = join(source, 'public');
  const assets = statSync(publicPath, { throwIfNoEntry: false })?.isDirectory() ? realpathSync(publicPath) : undefined;
  if (relative(contentPath, content) || (assets && relative(publicPath, assets))) {
    throw new Error(`The content/docs and public directories must resolve directly inside ${source}.`);
  }
  const destination = resolve(root, andromedaDocsDirectory(mode));
  const parentDir = dirname(destination);

  const parent = lstatSync(parentDir, { throwIfNoEntry: false });
  if (parent && !parent.isDirectory()) {
    throw new Error(`Move ${parentDir} so Next.js can create its local docs directory.`);
  }
  if (
    contains(destination, source) ||
    [content, assets].some((path) => {
      return path && (contains(path, parentDir) || contains(destination, path));
    })
  ) {
    throw new Error(`Choose a docs source outside the generated copy at ${destination}.`);
  }

  mkdirSync(parentDir, { recursive: true });
  const staging = mkdtempSync(join(parentDir, `.${basename(destination)}-`));
  const backup = `${staging}-previous`;
  try {
    const reservedPublic = join(content, 'public');
    cpSync(content, staging, {
      recursive: true,
      filter: (path) => {
        return relative(reservedPublic, path) !== '' && isCopyable(path);
      },
    });
    if (assets) {
      cpSync(assets, join(staging, 'public'), { recursive: true, filter: isCopyable });
    }
    writeFileSync(join(staging, copyMarker), '', { flag: 'wx' });

    const existing = lstatSync(destination, { throwIfNoEntry: false });
    if (
      existing &&
      (!existing.isDirectory() || !lstatSync(join(destination, copyMarker), { throwIfNoEntry: false })?.isFile())
    ) {
      throw new Error(`Move ${destination} so Next.js can install its generated docs copy.`);
    }

    if (existing) {
      renameSync(destination, backup);
    }
    try {
      renameSync(staging, destination);
    } catch (error) {
      if (existing) {
        renameSync(backup, destination);
      }
      throw error;
    }

    if (existing) {
      removeGeneratedDirectory(backup, parentDir);
    }
  } finally {
    if (lstatSync(staging, { throwIfNoEntry: false })) {
      removeGeneratedDirectory(staging, parentDir);
    }
  }
}

/** @param {string} phase */
export default function config(phase) {
  const target = siteId();
  const { basePath } = getSiteProfile();
  const dev = phase === PHASE_DEVELOPMENT_SERVER;
  const docs = target === docsTarget;
  const outDir = dev ? `.source/${target}` : undefined;
  const common = {
    agentRules: false,
    images: { unoptimized: true },
    basePath,
    pageExtensions: [`${target}.tsx`, `${target}.ts`, 'tsx'],
    experimental: { strictRouteTypes: true },
  };

  if (docs) {
    // Turbopack evaluates the config again to validate it after startup.
    if (!dev || !devDocsCopied) {
      copyAndromedaDocs(websiteRoot, dev ? 'dev' : 'build');
      if (dev) {
        devDocsCopied = true;
      }
    }
    common.turbopack = { root: websiteRoot };

    if (dev) {
      const sourceEntry = `./${outDir}/server.ts`;
      common.pageExtensions.unshift('andromeda-docs.dev.ts');
      common.turbopack.resolveAlias = { '@/.source/server': sourceEntry };
      common.webpack = (config) => {
        config.resolve.alias['@/.source/server'] = fileURLToPath(new URL(sourceEntry, import.meta.url));
        return config;
      };
    }
  }

  const configPath = docs ? `source.andromeda-docs${dev ? '.dev' : ''}.config.ts` : undefined;
  const withMDX = createMDX({ outDir, configPath });
  if (dev) {
    return withMDX({
      ...common,
      distDir: `.next-local/${target}`,
      async redirects() {
        const port = process.env.PORT;
        if (!basePath || !port) {
          return [];
        }

        return [{ source: '/', destination: `http://localhost:${port}${basePath}`, basePath: false, permanent: false }];
      },
    });
  }
  if (process.env.npm_lifecycle_event === 'types:check') {
    return withMDX(common);
  }

  return withMDX({
    ...common,
    output: 'export',
    ...(docs || target === blogTarget ? { adapterPath: fileURLToPath(import.meta.url) } : {}),
    // Keep the mount in the export's filesystem so plain serve can host it.
    distDir: `out/${target}${basePath}`,
    experimental: { ...common.experimental, turbopackFileSystemCacheForBuild: false },
  });
}

// Next loads this module through adapterPath to run the hook after export.
/** @type {import('next').NextAdapter['onBuildComplete']} */
config.onBuildComplete = async ({ outputs }) => {
  const target = siteId();
  const notFound = outputs.staticFiles.find(({ id }) => {
    return id.replace(/^[\\/]/, '') === '404.html';
  });
  if (!notFound) {
    throw new Error(`Could not locate the ${getSiteProfile(target).name} 404 export.`);
  }

  // serve looks for 404.html at the serving root, one level above the mounted export.
  await copyFile(notFound.filePath, resolve(dirname(notFound.filePath), '..', '404.html'));

  if (target !== docsTarget) {
    return;
  }

  const andromedaPublicDir = resolve(websiteRoot, andromedaDocsDirectory('build'), 'public');
  if (!existsSync(andromedaPublicDir)) {
    return;
  }

  const home = outputs.staticFiles.find(({ id }) => {
    return id.replace(/^[\\/]/, '') === 'index.html';
  });
  if (!home) {
    throw new Error('Could not locate the Andromeda docs export.');
  }

  const exportDir = dirname(home.filePath);
  const entries = await readdir(andromedaPublicDir, { recursive: true, withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile()) {
      continue;
    }
    const source = join(entry.parentPath, entry.name);
    const destination = join(exportDir, relative(andromedaPublicDir, source));
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(source, destination, constants.COPYFILE_EXCL);
  }
};
