import type {
  LoadContext,
  OptionValidationContext,
  Plugin,
} from "@docusaurus/types";
import type { BaiduAnalyticsOptions } from "./services/baidu-analytics";
import type { ChannelioOptions } from "./services/channelio";
import type { ChatraOptions } from "./services/chatra";
import type { ClarityOptions } from "./services/clarity";
import type { CloudflareAnalyticsOptions } from "./services/cloudflare-analytics";
import type { GitterOptions } from "./services/gitter";
import type { GoogleAdsenseOptions } from "./services/google-adsense";
import type { IntercomOptions } from "./services/intercom";
import type { MetaPixelOptions } from "./services/meta-pixel";
import type { NaverAnalyticsOptions } from "./services/naver-analytics";
import type { SentryOptions } from "./services/sentry";
import type { VercelAnalyticsOptions } from "./services/vercel-analytics";
import type { YandexMetricaOptions } from "./services/yandex-metrica";

import { Joi } from "@docusaurus/utils-validation";
import { services } from "./registry";

export type {
  BaiduAnalyticsOptions,
  ChannelioOptions,
  ChatraOptions,
  ClarityOptions,
  CloudflareAnalyticsOptions,
  GitterOptions,
  GoogleAdsenseOptions,
  IntercomOptions,
  MetaPixelOptions,
  NaverAnalyticsOptions,
  SentryOptions,
  VercelAnalyticsOptions,
  YandexMetricaOptions,
};

/** Options of the combined plugin. A service is on when its key is set. */
export interface Options {
  baiduAnalytics?: BaiduAnalyticsOptions;
  channelio?: ChannelioOptions;
  chatra?: ChatraOptions;
  clarity?: ClarityOptions;
  cloudflareAnalytics?: CloudflareAnalyticsOptions;
  gitter?: GitterOptions;
  googleAdsense?: GoogleAdsenseOptions;
  intercom?: IntercomOptions;
  metaPixel?: MetaPixelOptions;
  naverAnalytics?: NaverAnalyticsOptions;
  sentry?: SentryOptions;
  vercelAnalytics?: VercelAnalyticsOptions;
  yandexMetrica?: YandexMetricaOptions;
}

export type PluginOptions = Options;

const pluginOptionsSchema = Joi.object<Options>(
  Object.fromEntries(services.map((service) => [service.key, service.schema])),
);

export default async function scripts(
  _: LoadContext,
  options: PluginOptions,
): Promise<Plugin> {
  return {
    injectHtmlTags() {
      return {
        headTags: services.flatMap((service) =>
          service.combinedHeadTags(options),
        ),
      };
    },
    name: "@gracefullight/docusaurus-plugin-scripts",
  };
}

export function validateOptions({
  options,
  validate,
}: OptionValidationContext<Options, PluginOptions>) {
  const validatedOptions = validate(pluginOptionsSchema, options);
  return validatedOptions;
}
