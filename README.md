# @gracefullight/docusaurus-plugins

This monorepo contains a collection of plugins for [Docusaurus](https://docusaurus.io/) to enhance your documentation website. The following plugins are included:

- [@gracefullight/docusaurus-plugin-scripts](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-scripts): analytics, chat and ad scripts for 13 services (Baidu Analytics, Channel.io, Chatra, Cloudflare Web Analytics, Gitter, Google AdSense, Intercom, Meta Pixel, Microsoft Clarity, Naver Analytics, Sentry, Vercel Web Analytics and Yandex Metrica), from one plugin entry or one subpath per service.
- [@gracefullight/docusaurus-plugin-copy-markdown](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-copy-markdown): a Copy page as Markdown button on docs and blog pages.
- [@gracefullight/docusaurus-plugin-tailwind](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-tailwind): Tailwind CSS for your Docusaurus site.

Each of the 13 services used to have a standalone package, such as `@gracefullight/docusaurus-plugin-microsoft-clarity` or `@gracefullight/docusaurus-plugin-sentry`. Those packages are no longer developed. The versions on npm keep working, and [Moving from the standalone packages](https://github.com/gracefullight/docusaurus-plugins/tree/main/packages/docusaurus-plugin-scripts#moving-from-the-standalone-packages) shows how to switch.

## Installation

You can install these plugins via bun:

```bash
bun add @gracefullight/docusaurus-plugin-${PLUGIN_NAME}
```

## Usage

To use these plugins, you will need to configure them in your Docusaurus `docusaurus.config.js` file. Please refer to the individual plugin's README for specific configuration instructions.

## Contributing

Contributions are welcome. If you find a bug or want to suggest a new feature, please open an issue or a pull request. A new analytics, chat or ad service goes into `@gracefullight/docusaurus-plugin-scripts`. Run `bun run gen service`: it asks for the service name, its required option and the host its script loads from. It then adds the service file, its registry entry, its key in the combined `Options`, its subpath in `exports` and `typesVersions`, sample options, a test, and a README section, and prints the steps left to you (the real install snippet and the README text). To start another kind of plugin, run `bun run gen plugin`, which creates a package under the repository's license.

## License

This repository is licensed under the MIT + NO CLAUDE License (MITNC-1.0). See [LICENSE](LICENSE).

Versions and contributions made before 2026-12-20 were released under the MIT License; see [LICENSES/MIT.txt](https://github.com/gracefullight/docusaurus-plugins/blob/main/LICENSES/MIT.txt).
