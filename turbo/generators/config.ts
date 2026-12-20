import type { PlopTypes } from "@turbo/gen";
import type { ServiceNames } from "./service";

import { execSync } from "node:child_process";
import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";
import {
  camelCase,
  kebabCase,
  pascalCase,
  snakeCase,
  startCase,
} from "es-toolkit";
import { toLower, toUpper } from "es-toolkit/compat";
import { addService, remainingSteps, SCRIPTS_DIR } from "./service";

const templateRoot = path.resolve("turbo/generators/templates/plugin");

function serviceFile(title: string): string {
  return kebabCase(title);
}

function serviceNames(answers: Record<string, string>): ServiceNames {
  const file = serviceFile(answers.title ?? "");
  return {
    domain: (answers.domain ?? "")
      .trim()
      .replace(/^https?:\/\//, "")
      .replace(/\/+$/, ""),
    file,
    key: camelCase(file),
    option: camelCase(answers.option ?? ""),
    title: (answers.title ?? "").trim(),
    type: `${pascalCase(file)}Options`,
  };
}

/** Lets Biome sort imports and keys and format what the generator wrote. */
function format(files: string[]): string {
  try {
    execSync(`bunx biome check --write ${files.join(" ")}`, {
      stdio: "inherit",
    });
    return "formatted with Biome";
  } catch {
    return `Biome reported problems: run bunx biome check --write ${files.join(" ")}`;
  }
}

export default function generator(plop: PlopTypes.NodePlopAPI) {
  plop.setGenerator("service", {
    actions: (answers) => {
      if (!answers) return [];
      const names = serviceNames(answers);
      return [
        () => {
          const files = addService(process.cwd(), names);
          return `added ${names.title} (${names.key}, /${names.file}):\n${files.join("\n")}\n${format(files)}`;
        },
        () => remainingSteps(names),
      ];
    },
    description:
      "add an analytics, chat or ad service to @gracefullight/docusaurus-plugin-scripts",
    prompts: [
      {
        message: "Service name, as shown in the docs (for example Plausible)",
        name: "title",
        type: "input",
        validate: (value: string) => {
          const file = serviceFile(value);
          if (!/^[a-z]+(-[a-z]+)*$/.test(file)) {
            return "Use letters, spaces and hyphens only.";
          }
          if (existsSync(`${SCRIPTS_DIR}/src/services/${file}.ts`)) {
            return `${SCRIPTS_DIR}/src/services/${file}.ts already exists.`;
          }
          return true;
        },
      },
      {
        default: "siteId",
        message: "Required option name",
        name: "option",
        type: "input",
        validate: (value: string) =>
          /^[a-z][A-Za-z0-9]*$/.test(camelCase(value)) ||
          "Use a name such as siteId.",
      },
      {
        message: "Script origin host (for example plausible.io)",
        name: "domain",
        type: "input",
        validate: (value: string) =>
          value.trim() !== "" || "The host the service's script loads from.",
      },
    ],
  });

  plop.setGenerator("plugin", {
    actions: (answers) => {
      if (!answers) return [];
      const pluginName = kebabCase(answers.pluginName);
      const option = camelCase(answers.option);
      const data = {
        option,
        optionUpper: toUpper(snakeCase(option)),
        pluginName,
        pluginNameCamel: camelCase(pluginName),
        pluginNameLower: toLower(pluginName.replace(/-/g, " ")),
        pluginNameStart: startCase(toLower(pluginName)),
      };
      const destination = `packages/docusaurus-plugin-${pluginName}`;
      return [
        {
          base: templateRoot,
          data,
          destination,
          stripExtensions: ["hbs"],
          templateFiles: `${templateRoot}/**/*`,
          type: "addMany",
        },
        () => {
          copyFileSync("LICENSE", path.join(destination, "LICENSE"));
          return "copied the repository LICENSE";
        },
        () => {
          execSync("bun install", { stdio: "inherit" });
          return "installed dependencies";
        },
        () =>
          [
            `Next steps for ${destination}:`,
            "- Add it to release-please-config.json and .release-please-manifest.json, to the package choices in .github/workflows/release-please.yml, and to the root README.",
            "- The first npm publish has to be done by hand (from the tarball the release workflow uploads) before its trusted publisher can be registered on npm.",
          ].join("\n"),
      ];
    },
    description:
      "create a new plugin package (analytics, chat and ad scripts go into docusaurus-plugin-scripts: use the service generator)",
    prompts: [
      {
        message: "Plugin name",
        name: "pluginName",
        type: "input",
      },
      {
        default: "key",
        message: "Required option name",
        name: "option",
        type: "input",
      },
    ],
  });
}
