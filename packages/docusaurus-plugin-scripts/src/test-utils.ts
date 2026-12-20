import type {
  HtmlTagObject,
  LoadContext,
  OptionValidationContext,
  Plugin,
  Validate,
} from "@docusaurus/types";
import type { Options } from "./index";

import { normalizePluginOptions } from "@docusaurus/utils-validation";

/** Runs a plugin's `validateOptions` the way Docusaurus does. */
export function validateWith<In, Out>(
  validateOptions: (context: OptionValidationContext<In, Out>) => Out,
  options: unknown,
): Out {
  return validateOptions({
    options: options as In,
    validate: normalizePluginOptions as unknown as Validate<In, Out>,
  });
}

/** Creates a plugin instance and returns the head tags it injects. */
export async function injectedHeadTags<Options>(
  plugin: (context: LoadContext, options: Options) => Promise<Plugin>,
  options: Options,
): Promise<HtmlTagObject[]> {
  const instance = await plugin({} as LoadContext, options);
  const tags = instance.injectHtmlTags?.({ content: undefined });
  return (tags?.headTags ?? []) as HtmlTagObject[];
}

/** Option values that try to break out of a script, an attribute or a URL. */
export const HOSTILE_VALUE = `x'";</script><script>alert(1)</script>&a=b#c/d`;

/** Valid options for every service, keyed like the combined plugin. */
export const SAMPLE_OPTIONS: Required<Options> = {
  baiduAnalytics: { siteId: "0123abcd" },
  channelio: { pluginKey: "plugin-key" },
  chatra: { chatraId: "chatra-id" },
  clarity: { projectId: "project-id" },
  cloudflareAnalytics: { token: "token" },
  gitter: { room: "org/room" },
  googleAdsense: { adClient: "ca-pub-123" },
  intercom: { appId: "abc123" },
  metaPixel: { pixelId: "1234567890" },
  naverAnalytics: { siteId: "site-id" },
  sentry: { publicKey: "public-key", tracesSampleRate: 0.5 },
  vercelAnalytics: { mode: "production" },
  yandexMetrica: { counterId: 12_345, webvisor: true },
};
