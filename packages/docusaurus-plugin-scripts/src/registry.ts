import { baiduAnalytics } from "./services/baidu-analytics";
import { channelio } from "./services/channelio";
import { chatra } from "./services/chatra";
import { clarity } from "./services/clarity";
import { cloudflareAnalytics } from "./services/cloudflare-analytics";
import { gitter } from "./services/gitter";
import { googleAdsense } from "./services/google-adsense";
import { intercom } from "./services/intercom";
import { metaPixel } from "./services/meta-pixel";
import { naverAnalytics } from "./services/naver-analytics";
import { sentry } from "./services/sentry";
import { vercelAnalytics } from "./services/vercel-analytics";
import { yandexMetrica } from "./services/yandex-metrica";

/**
 * Every service, in the order the combined plugin emits their tags. Each one
 * also has a subpath export named after its file in `./services`.
 */
export const services = [
  baiduAnalytics,
  channelio,
  chatra,
  clarity,
  cloudflareAnalytics,
  gitter,
  googleAdsense,
  intercom,
  metaPixel,
  naverAnalytics,
  sentry,
  vercelAnalytics,
  yandexMetrica,
] as const;
