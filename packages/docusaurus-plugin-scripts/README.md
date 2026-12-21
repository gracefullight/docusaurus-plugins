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
    [
      "@gracefullight/docusaurus-plugin-scripts/clarity",
      { projectId: "YOUR_PROJECT_ID" },
    ],
  ],
};
```

Use one form per service: a service set in both the combined entry and its subpath is added twice.

Each service adds its standard install snippet to `<head>`, after a preconnect link to its own origin. A service without a required option is turned on with an empty object, for example `vercelAnalytics: {}`. The plugin does not send extra page views when Docusaurus changes pages on the client.

## Services

| Service                                               | Key                   | Subpath                 | Options                                 |
| ----------------------------------------------------- | --------------------- | ----------------------- | --------------------------------------- |
| [Baidu Analytics](#baidu-analytics)                   | `baiduAnalytics`      | `/baidu-analytics`      | `siteId`                                |
| [Channel.io](#channelio)                              | `channelio`           | `/channelio`            | `pluginKey`                             |
| [Chatra](#chatra)                                     | `chatra`              | `/chatra`               | `chatraId`                              |
| [Cloudflare Web Analytics](#cloudflare-web-analytics) | `cloudflareAnalytics` | `/cloudflare-analytics` | `token`                                 |
| [Gitter](#gitter)                                     | `gitter`              | `/gitter`               | `room`                                  |
| [Google AdSense](#google-adsense)                     | `googleAdsense`       | `/google-adsense`       | `adClient`                              |
| [Intercom](#intercom)                                 | `intercom`            | `/intercom`             | `appId`                                 |
| [Meta Pixel](#meta-pixel)                             | `metaPixel`           | `/meta-pixel`           | `pixelId`                               |
| [Microsoft Clarity](#microsoft-clarity)               | `clarity`             | `/clarity`              | `projectId`                             |
| [Naver Analytics](#naver-analytics)                   | `naverAnalytics`      | `/naver-analytics`      | `siteId`                                |
| [Sentry](#sentry)                                     | `sentry`              | `/sentry`               | `publicKey`, `lazy`, `tracesSampleRate` |
| [Vercel Web Analytics](#vercel-web-analytics)         | `vercelAnalytics`     | `/vercel-analytics`     | `mode`                                  |
| [Yandex Metrica](#yandex-metrica)                     | `yandexMetrica`       | `/yandex-metrica`       | `counterId`, `webvisor`                 |

### Baidu Analytics

[Baidu Analytics](https://tongji.baidu.com) (Baidu Tongji) is the web analytics service of Baidu, widely used for sites with visitors from China.

**Where to find the site ID:** open the tracking code Baidu Tongji gives you for your site. The site ID is the string after `hm.js?` in that code, as in `https://hm.baidu.com/hm.js?<site ID>`.

| Option   | Type   | Required | Default | Description                |
| -------- | ------ | -------- | ------- | -------------------------- |
| `siteId` | string | yes      | none    | Your Baidu Tongji site ID. |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { baiduAnalytics: { siteId: "YOUR_SITE_ID" } }],
],
```

On its own:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts/baidu-analytics", { siteId: "YOUR_SITE_ID" }],
],
```

Adds a preconnect link to `https://hm.baidu.com`, `<script async src="https://hm.baidu.com/hm.js?<site ID>">`, and an inline script that creates the `_hmt` command queue.

Replaces [`@gracefullight/docusaurus-plugin-baidu-analytics`](#moving-from-the-standalone-packages).

### Channel.io

[Channel Talk](https://channel.io) (channel.io) is a live chat and customer messenger.

**Where to find the plugin key:** in the JavaScript install code Channel Talk gives you for your channel, it is the `pluginKey` passed to `ChannelIO('boot', ...)`.

| Option      | Type   | Required | Default | Description                   |
| ----------- | ------ | -------- | ------- | ----------------------------- |
| `pluginKey` | string | yes      | none    | Your Channel Talk plugin key. |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { channelio: { pluginKey: "YOUR_PLUGIN_KEY" } }],
],
```

On its own:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts/channelio", { pluginKey: "YOUR_PLUGIN_KEY" }],
],
```

Adds a preconnect link to `https://cdn.channel.io` and an inline script that loads the messenger from `https://cdn.channel.io/plugin/ch-plugin-web.js` and boots it with your plugin key.

Replaces [`@gracefullight/docusaurus-plugin-channelio`](#moving-from-the-standalone-packages).

### Chatra

[Chatra](https://chatra.com) is a live chat widget.

**Where to find the Chatra ID:** in the widget installation code from your Chatra dashboard, it is the value assigned to `ChatraID` (`w.ChatraID = '...'`).

| Option     | Type   | Required | Default | Description     |
| ---------- | ------ | -------- | ------- | --------------- |
| `chatraId` | string | yes      | none    | Your Chatra ID. |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { chatra: { chatraId: "YOUR_CHATRA_ID" } }],
],
```

On its own:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts/chatra", { chatraId: "YOUR_CHATRA_ID" }],
],
```

Adds a preconnect link to `https://call.chatra.io` and an inline script that sets `ChatraID` and loads `https://call.chatra.io/chatra.js`.

Replaces [`@gracefullight/docusaurus-plugin-chatra`](#moving-from-the-standalone-packages).

### Cloudflare Web Analytics

[Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) is privacy-first analytics from Cloudflare.

**Where to find the token:** in the [Cloudflare dashboard](https://dash.cloudflare.com), open Web Analytics, add or select your site, and look at its JS snippet. The token is the `token` value in `data-cf-beacon='{"token": "..."}'`.

| Option  | Type   | Required | Default | Description                    |
| ------- | ------ | -------- | ------- | ------------------------------ |
| `token` | string | yes      | none    | Your Web Analytics site token. |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { cloudflareAnalytics: { token: "YOUR_TOKEN" } }],
],
```

On its own:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts/cloudflare-analytics", { token: "YOUR_TOKEN" }],
],
```

Adds a preconnect link to `https://static.cloudflareinsights.com` and `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"<token>"}'>`.

Replaces [`@gracefullight/docusaurus-plugin-cloudflare-analytics`](#moving-from-the-standalone-packages).

### Gitter

[Gitter](https://gitter.im) chat rooms, embedded on your site with the Gitter Sidecar widget.

**Where to find the room:** it is the room's path on gitter.im, for example `my-org/my-room` for `https://gitter.im/my-org/my-room`.

| Option | Type   | Required | Default | Description                             |
| ------ | ------ | -------- | ------- | --------------------------------------- |
| `room` | string | yes      | none    | The Gitter room to open, as `org/room`. |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { gitter: { room: "YOUR_ORG/YOUR_ROOM" } }],
],
```

On its own:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts/gitter", { room: "YOUR_ORG/YOUR_ROOM" }],
],
```

Adds a preconnect link to `https://sidecar.gitter.im`, an inline script that sets the room for Sidecar, and `<script async src="https://sidecar.gitter.im/dist/sidecar.v1.js">`.

Replaces [`@gracefullight/docusaurus-plugin-gitter`](#moving-from-the-standalone-packages).

### Google AdSense

[Google AdSense](https://adsense.google.com) shows Google ads on your site.

**Where to find the ad client:** it is your AdSense publisher ID with the `ca-` prefix, `ca-pub-` followed by 16 digits. AdSense shows the publisher ID in your account information, and the ad code it gives you contains it as `client=ca-pub-...`.

| Option     | Type   | Required | Default | Description                                                       |
| ---------- | ------ | -------- | ------- | ----------------------------------------------------------------- |
| `adClient` | string | yes      | none    | Your AdSense client, `ca-pub-` followed by your publisher number. |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { googleAdsense: { adClient: "ca-pub-0000000000000000" } }],
],
```

On its own:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts/google-adsense", { adClient: "ca-pub-0000000000000000" }],
],
```

Adds a preconnect link to `https://pagead2.googlesyndication.com` and `<script async crossOrigin="anonymous" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=<ad client>">`.

Replaces [`@gracefullight/docusaurus-plugin-google-adsense`](#moving-from-the-standalone-packages).

### Intercom

[Intercom](https://www.intercom.com) is a customer messenger and help desk.

**Where to find the app ID:** it is your Intercom workspace ID, which Intercom also calls the app ID. It is the `app_id` in the Messenger installation code, and the part after `/a/apps/` in the address of your Intercom workspace.

| Option  | Type   | Required | Default | Description                       |
| ------- | ------ | -------- | ------- | --------------------------------- |
| `appId` | string | yes      | none    | Your Intercom workspace (app) ID. |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { intercom: { appId: "YOUR_APP_ID" } }],
],
```

On its own:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts/intercom", { appId: "YOUR_APP_ID" }],
],
```

Adds a preconnect link to `https://widget.intercom.io` and an inline script that sets `window.intercomSettings` and loads `https://widget.intercom.io/widget/<app ID>`.

Replaces [`@gracefullight/docusaurus-plugin-intercom`](#moving-from-the-standalone-packages).

### Meta Pixel

[Meta Pixel](https://www.facebook.com/business/tools/meta-pixel) measures visits for Facebook and Instagram ads.

**Where to find the pixel ID:** in Meta Events Manager, select your pixel (Meta also calls it a dataset). The pixel ID is the number shown with it.

| Option    | Type   | Required | Default | Description         |
| --------- | ------ | -------- | ------- | ------------------- |
| `pixelId` | string | yes      | none    | Your Meta Pixel ID. |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { metaPixel: { pixelId: "YOUR_PIXEL_ID" } }],
],
```

On its own:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts/meta-pixel", { pixelId: "YOUR_PIXEL_ID" }],
],
```

Adds a preconnect link to `https://connect.facebook.net` and the Meta Pixel base code, which loads `https://connect.facebook.net/en_US/fbevents.js`, initialises your pixel and tracks one `PageView`.

Replaces [`@gracefullight/docusaurus-plugin-meta-pixel`](#moving-from-the-standalone-packages).

### Microsoft Clarity

[Microsoft Clarity](https://clarity.microsoft.com) records sessions and heatmaps of how visitors use your site.

**Where to find the project ID:** in Clarity, open your project's settings. The project ID is shown on the overview, and it is the last argument of the tracking code, `"clarity", "script", "<project ID>"`.

| Option      | Type   | Required | Default | Description              |
| ----------- | ------ | -------- | ------- | ------------------------ |
| `projectId` | string | yes      | none    | Your Clarity project ID. |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { clarity: { projectId: "YOUR_PROJECT_ID" } }],
],
```

On its own:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts/clarity", { projectId: "YOUR_PROJECT_ID" }],
],
```

Adds a preconnect link to `https://www.clarity.ms` and an inline script that loads `https://www.clarity.ms/tag/<project ID>`.

Replaces [`@gracefullight/docusaurus-plugin-microsoft-clarity`](#moving-from-the-standalone-packages).

### Naver Analytics

[Naver Analytics](https://analytics.naver.com) is the web analytics service of Naver, widely used for sites with visitors from Korea.

**Where to find the site ID:** [site management](https://analytics.naver.com/management/mysites.html) in Naver Analytics lists your sites with their IDs. It is also the value of `wcs_add["wa"]` in the tracking script.

| Option   | Type   | Required | Default | Description                   |
| -------- | ------ | -------- | ------- | ----------------------------- |
| `siteId` | string | yes      | none    | Your Naver Analytics site ID. |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { naverAnalytics: { siteId: "YOUR_SITE_ID" } }],
],
```

On its own:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts/naver-analytics", { siteId: "YOUR_SITE_ID" }],
],
```

Adds a preconnect link to `https://wcs.naver.net`, `<script async src="https://wcs.naver.net/wcslog.js">`, and an inline script that sets the site ID and calls `wcs_do()` if `wcslog.js` has already loaded.

Replaces [`@gracefullight/docusaurus-plugin-naver-analytics`](#moving-from-the-standalone-packages).

### Sentry

[Sentry](https://sentry.io) error monitoring and tracing, through the Sentry Loader Script.

**Where to find the public key:** in Sentry, open your project's settings, Client Keys (DSN), and look at the Loader Script. The public key is the part of its address between `https://js.sentry-cdn.com/` and `.min.js`. See [Using the Loader](https://docs.sentry.io/platforms/javascript/install/lazy-load-sentry/#using-the-loader).

| Option             | Type               | Required | Default | Description                                                                                                                                   |
| ------------------ | ------------------ | -------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `publicKey`        | string             | yes      | none    | The public key of your project's Loader Script.                                                                                               |
| `lazy`             | boolean            | no       | `true`  | `true` writes `data-lazy="yes"`. `false` writes `data-lazy="no"`, which tells the Loader Script to load the SDK right away instead of lazily. |
| `tracesSampleRate` | number from 0 to 1 | no       | `1`     | Passed to `Sentry.init`: the share of transactions sent for tracing.                                                                          |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { sentry: { publicKey: "YOUR_PUBLIC_KEY", lazy: true, tracesSampleRate: 1 } }],
],
```

On its own:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts/sentry", { publicKey: "YOUR_PUBLIC_KEY", lazy: true, tracesSampleRate: 1 }],
],
```

Adds a preconnect link to `https://js.sentry-cdn.com`, the Loader Script `<script crossOrigin="anonymous" data-lazy="yes" src="https://js.sentry-cdn.com/<public key>.min.js">`, and an inline script that calls `Sentry.init` with `tracesSampleRate` once the SDK has loaded (`Sentry.onLoad`).

Replaces [`@gracefullight/docusaurus-plugin-sentry`](#moving-from-the-standalone-packages).

### Vercel Web Analytics

[Vercel Web Analytics](https://vercel.com/docs/analytics) for sites deployed on Vercel.

**There is no key:** turn on Web Analytics for the project in the Vercel dashboard, and add the plugin.

| Option | Type   | Required | Default | Description                                                                                                              |
| ------ | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------------------------ |
| `mode` | string | no       | none    | `development` or `test` loads the debug script (`/v1/script.debug.js`); any other value, or none, loads `/v1/script.js`. |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { vercelAnalytics: {} }],
],
```

On its own:

```js docusaurus.config.js
plugins: ["@gracefullight/docusaurus-plugin-scripts/vercel-analytics"],
```

Adds a preconnect link to `https://va.vercel-scripts.com` and `<script defer src="https://va.vercel-scripts.com/v1/script.js" data-sdkn="@vercel/analytics" data-sdkv="1.1.2">`.

Replaces [`@gracefullight/docusaurus-plugin-vercel-analytics`](#moving-from-the-standalone-packages).

### Yandex Metrica

[Yandex Metrica](https://metrica.yandex.com) is the web analytics service of Yandex.

**Where to find the counter ID:** Yandex Metrica shows the counter (tag) number next to each counter in your list of counters. Pass it as a number, not a string.

| Option      | Type    | Required | Default | Description                         |
| ----------- | ------- | -------- | ------- | ----------------------------------- |
| `counterId` | number  | yes      | none    | Your Yandex Metrica counter ID.     |
| `webvisor`  | boolean | no       | `false` | Turns on Session Replay (Webvisor). |

In the combined entry:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts", { yandexMetrica: { counterId: 12345678 } }],
],
```

On its own:

```js docusaurus.config.js
plugins: [
  ["@gracefullight/docusaurus-plugin-scripts/yandex-metrica", { counterId: 12345678 }],
],
```

Adds a preconnect link to `https://mc.yandex.ru` and the Metrica tag, which loads `https://mc.yandex.ru/metrika/tag.js?id=<counter ID>` and calls `ym(<counter ID>, "init", ...)` with `ssr`, `clickmap`, `trackLinks` and `accurateTrackBounce` on and `webvisor` as you set it.

Replaces [`@gracefullight/docusaurus-plugin-yandex-metrica`](#moving-from-the-standalone-packages).

## Moving from the standalone packages

Each service used to be a package of its own. Those 13 packages are no longer developed: the versions on npm keep working, but new sites should use this package, and fixes and new options land only here. Each standalone package maps to one key and one subpath, and the option names are the same, so you can move them by copy and paste.

| Standalone package                                                                                                            | Key in the combined config | Subpath                 |
| ----------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ----------------------- |
| [docusaurus-plugin-baidu-analytics](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-baidu-analytics)           | `baiduAnalytics`           | `/baidu-analytics`      |
| [docusaurus-plugin-channelio](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-channelio)                       | `channelio`                | `/channelio`            |
| [docusaurus-plugin-chatra](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-chatra)                             | `chatra`                   | `/chatra`               |
| [docusaurus-plugin-cloudflare-analytics](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-cloudflare-analytics) | `cloudflareAnalytics`      | `/cloudflare-analytics` |
| [docusaurus-plugin-gitter](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-gitter)                             | `gitter`                   | `/gitter`               |
| [docusaurus-plugin-google-adsense](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-google-adsense)             | `googleAdsense`            | `/google-adsense`       |
| [docusaurus-plugin-intercom](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-intercom)                         | `intercom`                 | `/intercom`             |
| [docusaurus-plugin-meta-pixel](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-meta-pixel)                     | `metaPixel`                | `/meta-pixel`           |
| [docusaurus-plugin-microsoft-clarity](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-microsoft-clarity)       | `clarity`                  | `/clarity`              |
| [docusaurus-plugin-naver-analytics](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-naver-analytics)           | `naverAnalytics`           | `/naver-analytics`      |
| [docusaurus-plugin-sentry](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-sentry)                             | `sentry`                   | `/sentry`               |
| [docusaurus-plugin-vercel-analytics](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-vercel-analytics)         | `vercelAnalytics`          | `/vercel-analytics`     |
| [docusaurus-plugin-yandex-metrica](https://www.npmjs.com/package/@gracefullight/docusaurus-plugin-yandex-metrica)             | `yandexMetrica`            | `/yandex-metrica`       |

For example, these two standalone entries:

```js docusaurus.config.js
module.exports = {
  plugins: [
    [
      "@gracefullight/docusaurus-plugin-microsoft-clarity",
      { projectId: "YOUR_PROJECT_ID" },
    ],
    [
      "@gracefullight/docusaurus-plugin-sentry",
      { publicKey: "YOUR_PUBLIC_KEY", lazy: true },
    ],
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

or, keeping one entry per service, `@gracefullight/docusaurus-plugin-microsoft-clarity` becomes `@gracefullight/docusaurus-plugin-scripts/clarity` and `@gracefullight/docusaurus-plugin-sentry` becomes `@gracefullight/docusaurus-plugin-scripts/sentry`. Remove the standalone package when you add the service here, or its scripts are added twice.

### What changes in the output

The option names, their validation and the emitted tags are the same as the standalone packages', with one deliberate difference: option values are now escaped. A value placed in an inline script is written as a JSON string literal, with `<`, `>` and `&` escaped, and a value placed in a URL is URI-encoded. For ordinary IDs this only changes quotes:

- Chatra, Gitter and Meta Pixel write the ID in double quotes instead of single quotes, and Intercom does the same for its widget URL.
- Intercom's `app_id` is now quoted. The standalone package wrote it without quotes, which only worked for numeric app IDs.

The plugin name Docusaurus reports is now `@gracefullight/docusaurus-plugin-scripts`, or `@gracefullight/docusaurus-plugin-scripts/<subpath>` for a subpath. It only shows in Docusaurus messages and debug metadata.

The standalone Yandex Metrica README showed `counterId` as a string. Validation has always required a number, in that package and in this one.

## TypeScript

The package exports the combined `Options` type and one options type per service:

```ts docusaurus.config.ts
import type { Options as ScriptsOptions } from "@gracefullight/docusaurus-plugin-scripts";

const scripts: ScriptsOptions = {
  clarity: { projectId: "YOUR_PROJECT_ID" },
};
```

The service types are `BaiduAnalyticsOptions`, `ChannelioOptions`, `ChatraOptions`, `ClarityOptions`, `CloudflareAnalyticsOptions`, `GitterOptions`, `GoogleAdsenseOptions`, `IntercomOptions`, `MetaPixelOptions`, `NaverAnalyticsOptions`, `SentryOptions`, `VercelAnalyticsOptions` and `YandexMetricaOptions`. Each subpath also exports `Options` and `PluginOptions` for its service, like the standalone package did.
