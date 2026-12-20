import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Adds a service to @gracefullight/docusaurus-plugin-scripts. Each step is a
 * plain string transform so it can be read and checked on its own.
 */

export const SCRIPTS_DIR = "packages/docusaurus-plugin-scripts";

const PACKAGE_NAME = "@gracefullight/docusaurus-plugin-scripts";
const SAMPLE_VALUE = "sample-id";

export interface ServiceNames {
  /** Script origin without scheme, e.g. `plausible.io`. */
  domain: string;
  /** File and subpath name in kebab case, e.g. `plausible-analytics`. */
  file: string;
  /** Key in the combined options, e.g. `plausibleAnalytics`. */
  key: string;
  /** Required option, e.g. `siteId`. */
  option: string;
  /** Display name, e.g. `Plausible Analytics`. */
  title: string;
  /** Options type, e.g. `PlausibleAnalyticsOptions`. */
  type: string;
}

const byText = (a: string, b: string) => (a < b ? -1 : Number(a > b));

/** The same slug GitHub and Docusaurus give a heading. */
export function headingAnchor(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\- ]/g, "")
    .replace(/ /g, "-");
}

/** Throws unless `source` contains `marker`, so a moved anchor fails loudly. */
function indexOf(source: string, marker: string, file: string): number {
  const index = source.indexOf(marker);
  if (index === -1) {
    throw new Error(`Could not find ${JSON.stringify(marker)} in ${file}.`);
  }
  return index;
}

/**
 * Inserts `line` into the lines between `start` and `end`, kept sorted. Every
 * existing line must match `shape`, so an unexpected layout fails loudly
 * instead of being reordered.
 */
function insertSortedLine(
  source: string,
  [start, end]: [string, string],
  line: string,
  shape: RegExp,
  file: string,
): string {
  const from = indexOf(source, start, file) + start.length;
  const to = source.indexOf(end, from);
  if (to === -1) {
    throw new Error(`Could not find ${JSON.stringify(end)} in ${file}.`);
  }
  const lines = source
    .slice(from, to)
    .split("\n")
    .filter((entry) => entry.trim() !== "");
  const unexpected = lines.find((entry) => !shape.test(entry));
  if (unexpected !== undefined) {
    throw new Error(
      `Unexpected line in ${file}: ${JSON.stringify(unexpected)}. Add the service there by hand.`,
    );
  }
  lines.push(line);
  lines.sort(byText);
  return `${source.slice(0, from)}${lines.join("\n")}\n${source.slice(to)}`;
}

/** Inserts an import before the first `./services/` import that sorts after it. */
function insertServiceImport(
  source: string,
  statement: string,
  pattern: RegExp,
  file: string,
): string {
  const imports = [...source.matchAll(pattern)];
  if (imports.length === 0) {
    throw new Error(`Could not find the service imports in ${file}.`);
  }
  const newPath = /"\.\/services\/([a-z-]+)"/.exec(statement)?.[1] ?? "";
  const next = imports.find((match) => (match[1] ?? "") > newPath);
  const last = imports.at(-1);
  // After the last import, skip its line break.
  const at = next
    ? (next.index ?? 0)
    : (last?.index ?? 0) + (last?.[0].length ?? 0) + 1;
  return `${source.slice(0, at)}${statement}\n${source.slice(at)}`;
}

export function serviceSource(names: ServiceNames): string {
  const { domain, file, key, option, type } = names;
  return `import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin, url } from "../define-tag-plugin";

export interface ${type} {
  ${option}: string;
}

export type PluginOptions = ${type};

export type Options = Partial<PluginOptions>;

export const ${key} = defineTagPlugin({
  key: "${key}",
  name: "${PACKAGE_NAME}/${file}",
  preconnect: "https://${domain}",
  schema: Joi.object<${type}>({
    ${option}: Joi.string().required(),
  }),
  // TODO: replace with the service's install snippet, and update its test in
  // services.test.ts. Put option values in only through the \`js\` (inline
  // scripts) and \`url\` (addresses) template tags.
  tags: (options) => [
    {
      attributes: {
        async: true,
        src: url\`https://${domain}/script.js?id=\${options.${option}}\`,
      },
      tagName: "script",
    },
  ],
});

export default ${key}.plugin;

export const validateOptions = ${key}.validateOptions;
`;
}

export function addToRegistry(source: string, names: ServiceNames): string {
  const withImport = insertServiceImport(
    source,
    `import { ${names.key} } from "./services/${names.file}";`,
    /^import \{ \w+ \} from "\.\/services\/([a-z-]+)";$/gm,
    "registry.ts",
  );
  return insertSortedLine(
    withImport,
    ["export const services = [\n", "] as const;"],
    `  ${names.key},`,
    /^ {2}\w+,$/,
    "registry.ts",
  );
}

export function addToIndex(source: string, names: ServiceNames): string {
  const withImport = insertServiceImport(
    source,
    `import type { ${names.type} } from "./services/${names.file}";`,
    /^import type \{\s*\w+,?\s*\} from "\.\/services\/([a-z-]+)";$/gm,
    "index.ts",
  );
  const withExport = insertSortedLine(
    withImport,
    ["export type {\n", "};"],
    `  ${names.type},`,
    /^ {2}\w+,$/,
    "index.ts",
  );
  return insertSortedLine(
    withExport,
    ["export interface Options {\n", "}"],
    `  ${names.key}?: ${names.type};`,
    /^ {2}\w+\?: \w+;$/,
    "index.ts",
  );
}

export function addToPackageJson(source: string, names: ServiceNames): string {
  const manifest = JSON.parse(source) as {
    exports: Record<string, string>;
    typesVersions: Record<string, Record<string, string[]>>;
  };
  const sorted = <T>(entries: Record<string, T>) =>
    Object.fromEntries(
      Object.entries(entries).sort(([a], [b]) => byText(a, b)),
    );
  manifest.exports = sorted({
    ...manifest.exports,
    [`./${names.file}`]: `./dist/services/${names.file}.js`,
  });
  manifest.typesVersions["*"] = sorted({
    ...manifest.typesVersions["*"],
    [names.file]: [`./dist/services/${names.file}.d.ts`],
  });
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

export function addSampleOptions(source: string, names: ServiceNames): string {
  return insertSortedLine(
    source,
    ["export const SAMPLE_OPTIONS: Required<Options> = {\n", "};"],
    `  ${names.key}: { ${names.option}: "${SAMPLE_VALUE}" },`,
    /^ {2}\w+: \{ .* \},$/,
    "test-utils.ts",
  );
}

export function addServiceTest(source: string, names: ServiceNames): string {
  const { domain, key, option, title } = names;
  const withImport = insertServiceImport(
    source,
    `import { ${key} } from "./services/${names.file}";`,
    /^import \{ \w+ \} from "\.\/services\/([a-z-]+)";$/gm,
    "services.test.ts",
  );
  const anchor = 'describe("every service", () => {';
  const at = indexOf(withImport, anchor, "services.test.ts");
  // Object keys in the order Biome sorts them.
  const unknownFirst = byText("notAnOption", option) < 0;
  const block = `describe("${key}", () => {
  it("loads the ${title} script", () => {
    expect(${key}.headTags({ ${option}: "${SAMPLE_VALUE}" })).toEqual([
      preconnect("https://${domain}"),
      {
        attributes: {
          async: true,
          src: "https://${domain}/script.js?id=${SAMPLE_VALUE}",
        },
        tagName: "script",
      },
    ]);
  });

  it("requires ${option} and rejects unknown options", () => {
    expect(() => validateWith(${key}.validateOptions, {})).toThrow(
      '"${option}" is required',
    );
    expect(() =>
      validateWith(${key}.validateOptions, {
        ${unknownFirst ? `notAnOption: true,\n        ${option}: "${SAMPLE_VALUE}",` : `${option}: "${SAMPLE_VALUE}",\n        notAnOption: true,`}
      }),
    ).toThrow('"notAnOption" is not allowed');
  });

  it("encodes a hostile ${option} in the script address", () => {
    const [, script] = ${key}.headTags({ ${option}: HOSTILE_VALUE });

    expect(script.attributes?.src).toBe(
      \`https://${domain}/script.js?id=\${encodeURIComponent(HOSTILE_VALUE)}\`,
    );
  });
});

`;
  return `${withImport.slice(0, at)}${block}${withImport.slice(at)}`;
}

export function addReadmeSection(source: string, names: ServiceNames): string {
  const { domain, file, key, option, title } = names;
  const placeholder = `YOUR_${option.replace(/([A-Z])/g, "_$1").toUpperCase()}`;
  const tableHeader =
    "| Service | Key | Subpath | Options |\n| --- | --- | --- | --- |\n";
  const tableStart =
    indexOf(source, tableHeader, "README.md") + tableHeader.length;
  const tableEnd = source.indexOf("\n\n", tableStart);
  const rows = source.slice(tableStart, tableEnd).split("\n");
  rows.push(
    `| [${title}](#${headingAnchor(title)}) | \`${key}\` | \`/${file}\` | \`${option}\` |`,
  );
  rows.sort((a, b) => byText(a.toLowerCase(), b.toLowerCase()));
  const withRow = `${source.slice(0, tableStart)}${rows.join("\n")}${source.slice(tableEnd)}`;

  const section = `### ${title}

TODO: one sentence on what ${title} is, with a link to it.

**Where to find the ${option}:** TODO: where the service shows it.

| Option | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| \`${option}\` | string | yes | none | TODO |

In the combined entry:

\`\`\`js docusaurus.config.js
plugins: [
  ["${PACKAGE_NAME}", { ${key}: { ${option}: "${placeholder}" } }],
],
\`\`\`

On its own:

\`\`\`js docusaurus.config.js
plugins: [
  ["${PACKAGE_NAME}/${file}", { ${option}: "${placeholder}" }],
],
\`\`\`

Adds a preconnect link to \`https://${domain}\` and TODO: the tags it adds.

`;
  const servicesEnd = indexOf(
    withRow,
    "## Moving from the standalone packages",
    "README.md",
  );
  const servicesStart = indexOf(withRow, "## Services\n", "README.md");
  const headings = [
    ...withRow.slice(servicesStart, servicesEnd).matchAll(/^### (.+)$/gm),
  ];
  const next = headings.find(
    (match) => (match[1] ?? "").toLowerCase() > title.toLowerCase(),
  );
  const at = next ? servicesStart + (next.index ?? 0) : servicesEnd;
  return `${withRow.slice(0, at)}${section}${withRow.slice(at)}`;
}

/**
 * Writes every change for a new service under `root` and returns the files
 * it touched, relative to `root`.
 */
export function addService(root: string, names: ServiceNames): string[] {
  const dir = join(root, SCRIPTS_DIR);
  const serviceFile = `src/services/${names.file}.ts`;
  if (existsSync(join(dir, serviceFile))) {
    throw new Error(`${SCRIPTS_DIR}/${serviceFile} already exists.`);
  }
  writeFileSync(join(dir, serviceFile), serviceSource(names));

  const edits: [string, (source: string, names: ServiceNames) => string][] = [
    ["src/registry.ts", addToRegistry],
    ["src/index.ts", addToIndex],
    ["package.json", addToPackageJson],
    ["src/test-utils.ts", addSampleOptions],
    ["src/services.test.ts", addServiceTest],
    ["README.md", addReadmeSection],
  ];
  for (const [file, edit] of edits) {
    const path = join(dir, file);
    writeFileSync(path, edit(readFileSync(path, "utf8"), names));
  }
  return [serviceFile, ...edits.map(([file]) => file)].map(
    (file) => `${SCRIPTS_DIR}/${file}`,
  );
}

/** What the generator cannot do for you. */
export function remainingSteps(names: ServiceNames): string {
  return [
    `Next steps for ${names.title}:`,
    `- Replace the placeholder tags in ${SCRIPTS_DIR}/src/services/${names.file}.ts with the service's install snippet, and update its test in src/services.test.ts to match.`,
    `- Add any further options to ${names.type}, the schema, SAMPLE_OPTIONS in src/test-utils.ts, the test and the README table.`,
    `- Fill the TODOs in the ${names.title} section of ${SCRIPTS_DIR}/README.md, and update the service count and list in that README's introduction and in the root README.`,
    "- Commit with a feat(scripts): title so release-please releases the package.",
  ].join("\n");
}
