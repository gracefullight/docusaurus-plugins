import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { services } from "./registry";

interface PackageJson {
  exports: Record<string, string>;
  files: string[];
  main: string;
  name: string;
  scripts: Record<string, string>;
  types: string;
  typesVersions: Record<string, Record<string, string[]>>;
}

const packageJson = JSON.parse(
  readFileSync("package.json", "utf8"),
) as PackageJson;

const subpaths = services.map((service) =>
  service.name.slice(`${packageJson.name}/`.length),
);

function declarationOf(file: string): string {
  return file.replace(/\.js$/, ".d.ts");
}

describe("package manifest", () => {
  it("only publishes built files", () => {
    expect(packageJson.files).toEqual(["dist"]);
    expect(packageJson.main).toBe("./dist/index.js");
    expect(packageJson.types).toBe("./dist/index.d.ts");
  });

  it("builds the root entry and one entry per service file", () => {
    expect(packageJson.scripts.build).toBe(
      "tsup src/index.ts src/services/*.ts --format cjs --dts --minify",
    );
  });

  it("exports the root and one subpath per service", () => {
    const expected: Record<string, string> = {
      ".": "./dist/index.js",
      "./package.json": "./package.json",
    };
    for (const subpath of subpaths) {
      expect(existsSync(`src/services/${subpath}.ts`)).toBe(true);
      expected[`./${subpath}`] = `./dist/services/${subpath}.js`;
    }

    expect(packageJson.exports).toEqual(expected);
  });

  it("maps subpath types for node10 module resolution", () => {
    expect(packageJson.typesVersions).toEqual({
      "*": Object.fromEntries(
        subpaths.map((subpath) => [
          subpath,
          [`./dist/services/${subpath}.d.ts`],
        ]),
      ),
    });
  });
});

/**
 * Installs the manifest with empty build outputs into a throwaway site and
 * resolves the plugin from there, the way Docusaurus and TypeScript do.
 */
describe("module resolution from a site", () => {
  let siteDir = "";
  let packageDir = "";

  beforeAll(() => {
    siteDir = realpathSync(
      mkdtempSync(path.join(tmpdir(), "docusaurus-plugin-scripts-")),
    );
    packageDir = path.join(siteDir, "node_modules", packageJson.name);
    const files = new Set<string>([packageJson.types]);
    for (const target of Object.values(packageJson.exports)) {
      if (target.endsWith(".js")) {
        files.add(target);
        files.add(declarationOf(target));
      }
    }
    for (const targets of Object.values(packageJson.typesVersions["*"])) {
      for (const target of targets) {
        files.add(target);
      }
    }
    for (const file of files) {
      const filePath = path.join(packageDir, file);
      mkdirSync(path.dirname(filePath), { recursive: true });
      writeFileSync(filePath, "");
    }
    writeFileSync(
      path.join(packageDir, "package.json"),
      JSON.stringify(packageJson),
    );
  });

  afterAll(() => {
    rmSync(siteDir, { force: true, recursive: true });
  });

  // Same lookup as Docusaurus: `resolveModuleName` picks the first name that
  // `require.resolve` finds from the site config, then the loader resolves it.
  // https://github.com/facebook/docusaurus/blob/v3.10.1/packages/docusaurus/src/server/plugins/moduleShorthand.ts
  function resolvePlugin(moduleName: string): string {
    const pluginRequire = createRequire(
      path.join(siteDir, "docusaurus.config.js"),
    );
    const [scope, packageName] = moduleName.split(/\/(?<rest>.*)/);
    const patterns = [
      `${scope}/${packageName}`,
      `${scope}/docusaurus-plugin-${packageName}`,
    ];
    const resolvedName = patterns.find((name) => {
      try {
        pluginRequire.resolve(name);
        return true;
      } catch {
        return false;
      }
    });
    if (resolvedName === undefined) {
      throw new Error(`Docusaurus could not resolve ${moduleName}`);
    }
    return pluginRequire.resolve(resolvedName);
  }

  function resolveTypes(
    moduleName: string,
    compilerOptions: ts.CompilerOptions,
  ): string | undefined {
    return ts.resolveModuleName(
      moduleName,
      path.join(siteDir, "docusaurus.config.ts"),
      compilerOptions,
      ts.sys,
    ).resolvedModule?.resolvedFileName;
  }

  const resolutionModes: Record<string, ts.CompilerOptions> = {
    // `@docusaurus/tsconfig` uses bundler resolution.
    bundler: {
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
    },
    node10: {
      module: ts.ModuleKind.CommonJS,
      moduleResolution: ts.ModuleResolutionKind.Node10,
    },
    node16: {
      module: ts.ModuleKind.Node16,
      moduleResolution: ts.ModuleResolutionKind.Node16,
    },
  };

  it("resolves the combined plugin by package name", () => {
    expect(resolvePlugin(packageJson.name)).toBe(
      path.join(packageDir, "dist/index.js"),
    );
  });

  it("resolves every service plugin by subpath", () => {
    expect(subpaths.length).toBeGreaterThan(0);
    for (const subpath of subpaths) {
      expect(resolvePlugin(`${packageJson.name}/${subpath}`)).toBe(
        path.join(packageDir, `dist/services/${subpath}.js`),
      );
    }
  });

  it("does not expose files outside the exports map", () => {
    expect(() =>
      createRequire(path.join(siteDir, "docusaurus.config.js")).resolve(
        `${packageJson.name}/dist/index.js`,
      ),
    ).toThrow(
      expect.objectContaining({ code: "ERR_PACKAGE_PATH_NOT_EXPORTED" }),
    );
  });

  for (const [mode, compilerOptions] of Object.entries(resolutionModes)) {
    it(`resolves types with ${mode} module resolution`, () => {
      expect(resolveTypes(packageJson.name, compilerOptions)).toBe(
        path.join(packageDir, "dist/index.d.ts"),
      );
      for (const subpath of subpaths) {
        expect(
          resolveTypes(`${packageJson.name}/${subpath}`, compilerOptions),
        ).toBe(path.join(packageDir, `dist/services/${subpath}.d.ts`));
      }
    });
  }
});
