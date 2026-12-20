# @gracefullight/docusaurus-plugins

This monorepo contains a collection of plugins for [Docusaurus](https://docusaurus.io/) to enhance your documentation website. The following plugins are included:

- [@gracefullight/docusaurus-plugin-baidu-analytics](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-baidu-analytics)
- [@gracefullight/docusaurus-plugin-channelio](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-channelio)
- [@gracefullight/docusaurus-plugin-chatra](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-chatra)
- [@gracefullight/docusaurus-plugin-cloudflare-analytics](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-cloudflare-analytics)
- [@gracefullight/docusaurus-plugin-copy-markdown](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-copy-markdown)
- [@gracefullight/docusaurus-plugin-gitter](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-gitter)
- [@gracefullight/docusaurus-plugin-google-adsense](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-google-adsense)
- [@gracefullight/docusaurus-plugin-intercom](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-intercom)
- [@gracefullight/docusaurus-plugin-meta-pixel](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-meta-pixel)
- [@gracefullight/docusaurus-plugin-microsoft-clarity](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-microsoft-clarity)
- [@gracefullight/docusaurus-plugin-naver-analytics](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-naver-analytics)
- [@gracefullight/docusaurus-plugin-scripts](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-scripts)
- [@gracefullight/docusaurus-plugin-sentry](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-sentry)
- [@gracefullight/docusaurus-plugin-tailwind](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-tailwind)
- [@gracefullight/docusaurus-plugin-vercel-analytics](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-vercel-analytics)
- [@gracefullight/docusaurus-plugin-yandex-metrica](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-yandex-metrica)

`@gracefullight/docusaurus-plugin-scripts` puts the analytics, chat and ad plugins in this list (every one except `copy-markdown` and `tailwind`) behind one plugin, with one key or subpath per service. See its README for usage and a migration table.

## Installation

You can install these plugins via bun:

```bash
bun add @gracefullight/docusaurus-plugin-${PLUGIN_NAME}
```

## Usage

To use these plugins, you will need to configure them in your Docusaurus `docusaurus.config.js` file. Please refer to the individual plugin's README for specific configuration instructions.

## Contributing

Contributions are welcome. If you find a bug or want to suggest a new feature, please open an issue or a pull request. To contribute a new plugin, you can use the command `bun run gen plugin`.

## License

This repository is licensed under the MIT + NO CLAUDE License (MITNC-1.0). See [LICENSE](LICENSE).

Versions and contributions made before 2026-12-20 were released under the MIT License; see [LICENSES/MIT.txt](https://github.com/gracefullight/docusaurus-plugins/blob/main/LICENSES/MIT.txt).
