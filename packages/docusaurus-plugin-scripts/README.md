# @gracefullight/docusaurus-plugin-scripts

One Docusaurus plugin for the analytics, chat and ad scripts that used to need one package each. Turn on any of 13 services from a single entry in `docusaurus.config.js`, or load one service on its own through a subpath.

## License

This package is licensed under the MIT + NO CLAUDE License (MITNC-1.0). See [LICENSE](./LICENSE).

## Installation

You can install this plugin via bun:

```bash
bun add @gracefullight/docusaurus-plugin-scripts
```

## Usage

### All services in one entry

Add the plugin once and give it one key per service. A service is on when its key is present, and each key takes the same options as the standalone package it replaces.

```js docusaurus.config.js
module.exports = {
  plugins: [
    [
      "@gracefullight/docusaurus-plugin-scripts",
      {
        clarity: { projectId: "YOUR_PROJECT_ID" },
        naverAnalytics: { siteId: "YOUR_SITE_ID" },
        channelio: { pluginKey: "YOUR_PLUGIN_KEY" },
      },
    ],
  ],
};
```

Unknown keys are rejected, and each key is validated with that service's own rules, so a typo fails the build instead of silently dropping a script. Tags are added to `<head>` in the order of the table below, whatever order the keys are written in.

### One service on its own

Every service is also a plugin of its own under a subpath of this package. It takes the service's options directly:

```js docusaurus.config.js
module.exports = {
  plugins: [
    ["@gracefullight/docusaurus-plugin-scripts/clarity", { projectId: "YOUR_PROJECT_ID" }],
  ],
};
```

Use one form per service: a service set in both the combined entry and its subpath is added twice.

## Services

| Service | Key | Subpath | Options |
| --- | --- | --- | --- |
| Baidu Analytics | `baiduAnalytics` | `/baidu-analytics` | `siteId` (string, required) |
| Channel.io | `channelio` | `/channelio` | `pluginKey` (string, required) |
| Chatra | `chatra` | `/chatra` | `chatraId` (string, required) |
| Microsoft Clarity | `clarity` | `/clarity` | `projectId` (string, required) |
| Cloudflare Web Analytics | `cloudflareAnalytics` | `/cloudflare-analytics` | `token` (string, required) |
| Gitter | `gitter` | `/gitter` | `room` (string, required) |
| Google AdSense | `googleAdsense` | `/google-adsense` | `adClient` (string, required) |
| Intercom | `intercom` | `/intercom` | `appId` (string, required) |
| Meta Pixel | `metaPixel` | `/meta-pixel` | `pixelId` (string, required) |
| Naver Analytics | `naverAnalytics` | `/naver-analytics` | `siteId` (string, required) |
| Sentry | `sentry` | `/sentry` | `publicKey` (string, required), `lazy` (boolean), `tracesSampleRate` (number from 0 to 1, default 1) |
| Vercel Web Analytics | `vercelAnalytics` | `/vercel-analytics` | `mode` (string; `development` or `test` loads the debug script) |
| Yandex Metrica | `yandexMetrica` | `/yandex-metrica` | `counterId` (number, required), `webvisor` (boolean) |

Every service adds a `preconnect` link to its own origin before its script, as the standalone packages do.

Services without a required option are turned on with an empty object, for example `vercelAnalytics: {}`.

## Migrating from the standalone packages

Each standalone package maps to one key and one subpath. The options are the same, so you can move them by copy and paste.

| Standalone package | Key in the combined config | Subpath |
| --- | --- | --- |
| [docusaurus-plugin-baidu-analytics](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-baidu-analytics) | `baiduAnalytics` | `/baidu-analytics` |
| [docusaurus-plugin-channelio](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-channelio) | `channelio` | `/channelio` |
| [docusaurus-plugin-chatra](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-chatra) | `chatra` | `/chatra` |
| [docusaurus-plugin-cloudflare-analytics](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-cloudflare-analytics) | `cloudflareAnalytics` | `/cloudflare-analytics` |
| [docusaurus-plugin-gitter](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-gitter) | `gitter` | `/gitter` |
| [docusaurus-plugin-google-adsense](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-google-adsense) | `googleAdsense` | `/google-adsense` |
| [docusaurus-plugin-intercom](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-intercom) | `intercom` | `/intercom` |
| [docusaurus-plugin-meta-pixel](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-meta-pixel) | `metaPixel` | `/meta-pixel` |
| [docusaurus-plugin-microsoft-clarity](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-microsoft-clarity) | `clarity` | `/clarity` |
| [docusaurus-plugin-naver-analytics](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-naver-analytics) | `naverAnalytics` | `/naver-analytics` |
| [docusaurus-plugin-sentry](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-sentry) | `sentry` | `/sentry` |
| [docusaurus-plugin-vercel-analytics](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-vercel-analytics) | `vercelAnalytics` | `/vercel-analytics` |
| [docusaurus-plugin-yandex-metrica](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-yandex-metrica) | `yandexMetrica` | `/yandex-metrica` |

For example, these two standalone entries:

```js docusaurus.config.js
module.exports = {
  plugins: [
    ["@gracefullight/docusaurus-plugin-microsoft-clarity", { projectId: "YOUR_PROJECT_ID" }],
    ["@gracefullight/docusaurus-plugin-sentry", { publicKey: "YOUR_PUBLIC_KEY", lazy: true }],
  ],
};
```

become one entry:

```js docusaurus.config.js
module.exports = {
  plugins: [
    [
      "@gracefullight/docusaurus-plugin-scripts",
      {
        clarity: { projectId: "YOUR_PROJECT_ID" },
        sentry: { publicKey: "YOUR_PUBLIC_KEY", lazy: true },
      },
    ],
  ],
};
```

or, keeping one entry per service, `@gracefullight/docusaurus-plugin-microsoft-clarity` becomes `@gracefullight/docusaurus-plugin-scripts/clarity` and `@gracefullight/docusaurus-plugin-sentry` becomes `@gracefullight/docusaurus-plugin-scripts/sentry`.

### What changes in the output

The tags are the same as the standalone packages emit, with one deliberate difference: option values are now escaped. A value placed in an inline script is written as a JSON string literal, with `<`, `>` and `&` escaped, and a value placed in a URL is URI-encoded. For ordinary IDs this only changes quotes:

- Chatra, Gitter and Meta Pixel write the ID in double quotes instead of single quotes, and Intercom does the same for its widget URL.
- Intercom's `app_id` is now quoted. The standalone package wrote it without quotes, which only worked for numeric app IDs.

## TypeScript

The package exports the combined `Options` type and one options type per service:

```ts docusaurus.config.ts
import type { Options as ScriptsOptions } from "@gracefullight/docusaurus-plugin-scripts";

const scripts: ScriptsOptions = {
  clarity: { projectId: "YOUR_PROJECT_ID" },
};
```

The service types are `BaiduAnalyticsOptions`, `ChannelioOptions`, `ChatraOptions`, `ClarityOptions`, `CloudflareAnalyticsOptions`, `GitterOptions`, `GoogleAdsenseOptions`, `IntercomOptions`, `MetaPixelOptions`, `NaverAnalyticsOptions`, `SentryOptions`, `VercelAnalyticsOptions` and `YandexMetricaOptions`. Each subpath also exports `Options` and `PluginOptions` for its service, like the standalone package did.
