/**
 * Compares every service with the standalone package it replaces, using that
 * package's source. The only expected differences come from writing option
 * values as escaped literals: a value that used to sit in single quotes, or
 * Intercom's unquoted app ID, now sits in double quotes.
 */
import type { HtmlTagObject, LoadContext, Plugin } from "@docusaurus/types";

import { describe, expect, it } from "vitest";
import legacyBaiduAnalytics, {
  validateOptions as validateLegacyBaiduAnalytics,
} from "../../docusaurus-plugin-baidu-analytics/src/index";
import legacyChannelio, {
  validateOptions as validateLegacyChannelio,
} from "../../docusaurus-plugin-channelio/src/index";
import legacyChatra, {
  validateOptions as validateLegacyChatra,
} from "../../docusaurus-plugin-chatra/src/index";
import legacyCloudflareAnalytics, {
  validateOptions as validateLegacyCloudflareAnalytics,
} from "../../docusaurus-plugin-cloudflare-analytics/src/index";
import legacyGitter, {
  validateOptions as validateLegacyGitter,
} from "../../docusaurus-plugin-gitter/src/index";
import legacyGoogleAdsense, {
  validateOptions as validateLegacyGoogleAdsense,
} from "../../docusaurus-plugin-google-adsense/src/index";
import legacyIntercom, {
  validateOptions as validateLegacyIntercom,
} from "../../docusaurus-plugin-intercom/src/index";
import legacyMetaPixel, {
  validateOptions as validateLegacyMetaPixel,
} from "../../docusaurus-plugin-meta-pixel/src/index";
import legacyClarity, {
  validateOptions as validateLegacyClarity,
} from "../../docusaurus-plugin-microsoft-clarity/src/index";
import legacyNaverAnalytics, {
  validateOptions as validateLegacyNaverAnalytics,
} from "../../docusaurus-plugin-naver-analytics/src/index";
import legacySentry, {
  validateOptions as validateLegacySentry,
} from "../../docusaurus-plugin-sentry/src/index";
import legacyVercelAnalytics, {
  validateOptions as validateLegacyVercelAnalytics,
} from "../../docusaurus-plugin-vercel-analytics/src/index";
import legacyYandexMetrica, {
  validateOptions as validateLegacyYandexMetrica,
} from "../../docusaurus-plugin-yandex-metrica/src/index";
import { services } from "./registry";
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
import { injectedHeadTags, validateWith } from "./test-utils";

type LegacyPlugin = (
  context: LoadContext,
  options: never,
) => Promise<Pick<Plugin, "injectHtmlTags" | "name">>;

interface ParityCase {
  /** The package the service replaces. */
  legacy: { plugin: LegacyPlugin; validateOptions: unknown };
  service: (typeof services)[number];
  options: object[];
  /** Expected changes in inline scripts, as [before, after]. */
  quoting?: [string, string][];
  /** Options both versions must reject. */
  invalid: object[];
}

const cases: ParityCase[] = [
  {
    invalid: [{}, { siteId: 1 }],
    legacy: {
      plugin: legacyBaiduAnalytics,
      validateOptions: validateLegacyBaiduAnalytics,
    },
    options: [{ siteId: "0123abcd" }],
    service: baiduAnalytics,
  },
  {
    invalid: [{}, { other: true, pluginKey: "key" }],
    legacy: {
      plugin: legacyChannelio,
      validateOptions: validateLegacyChannelio,
    },
    options: [{ pluginKey: "plugin-key" }],
    service: channelio,
  },
  {
    invalid: [{}],
    legacy: { plugin: legacyChatra, validateOptions: validateLegacyChatra },
    options: [{ chatraId: "chatra-id" }],
    quoting: [["'chatra-id'", '"chatra-id"']],
    service: chatra,
  },
  {
    invalid: [{}, { projectId: 123 }],
    legacy: { plugin: legacyClarity, validateOptions: validateLegacyClarity },
    options: [{ projectId: "project-id" }],
    service: clarity,
  },
  {
    invalid: [{}],
    legacy: {
      plugin: legacyCloudflareAnalytics,
      validateOptions: validateLegacyCloudflareAnalytics,
    },
    options: [{ token: "token" }],
    service: cloudflareAnalytics,
  },
  {
    invalid: [{}],
    legacy: { plugin: legacyGitter, validateOptions: validateLegacyGitter },
    options: [{ room: "org/room" }],
    quoting: [["'org/room'", '"org/room"']],
    service: gitter,
  },
  {
    invalid: [{}],
    legacy: {
      plugin: legacyGoogleAdsense,
      validateOptions: validateLegacyGoogleAdsense,
    },
    options: [{ adClient: "ca-pub-123" }],
    service: googleAdsense,
  },
  {
    invalid: [{}],
    legacy: { plugin: legacyIntercom, validateOptions: validateLegacyIntercom },
    options: [{ appId: "abc123" }],
    quoting: [
      ["app_id: abc123", 'app_id: "abc123"'],
      [
        "'https://widget.intercom.io/widget/abc123'",
        '"https://widget.intercom.io/widget/abc123"',
      ],
    ],
    service: intercom,
  },
  {
    invalid: [{}],
    legacy: {
      plugin: legacyMetaPixel,
      validateOptions: validateLegacyMetaPixel,
    },
    options: [{ pixelId: "1234567890" }],
    quoting: [["'1234567890'", '"1234567890"']],
    service: metaPixel,
  },
  {
    invalid: [{}],
    legacy: {
      plugin: legacyNaverAnalytics,
      validateOptions: validateLegacyNaverAnalytics,
    },
    options: [{ siteId: "site-id" }],
    service: naverAnalytics,
  },
  {
    invalid: [
      {},
      { publicKey: "key", tracesSampleRate: -0.1 },
      { publicKey: "key", tracesSampleRate: 1.5 },
      { lazy: "yes", publicKey: "key" },
    ],
    legacy: { plugin: legacySentry, validateOptions: validateLegacySentry },
    options: [
      { publicKey: "public-key" },
      { lazy: true, publicKey: "public-key", tracesSampleRate: 0 },
      { lazy: false, publicKey: "public-key", tracesSampleRate: 0.25 },
    ],
    service: sentry,
  },
  {
    invalid: [{ mode: 1 }],
    legacy: {
      plugin: legacyVercelAnalytics,
      validateOptions: validateLegacyVercelAnalytics,
    },
    options: [{}, { mode: "production" }, { mode: "development" }],
    service: vercelAnalytics,
  },
  {
    invalid: [{}, { counterId: "12345" }, { counterId: 1, webvisor: "yes" }],
    legacy: {
      plugin: legacyYandexMetrica as unknown as LegacyPlugin,
      validateOptions: validateLegacyYandexMetrica,
    },
    options: [
      { counterId: 12_345 },
      { counterId: 12_345, webvisor: true },
      { counterId: 12_345, webvisor: false },
    ],
    service: yandexMetrica,
  },
];

function requote(
  tags: HtmlTagObject[],
  quoting: [string, string][] = [],
): HtmlTagObject[] {
  return tags.map((tag) => {
    if (tag.innerHTML === undefined) {
      return tag;
    }
    let innerHTML = tag.innerHTML;
    for (const [before, after] of quoting) {
      expect(innerHTML).toContain(before);
      innerHTML = innerHTML.replaceAll(before, after);
    }
    return { ...tag, innerHTML };
  });
}

describe("parity with the standalone packages", () => {
  it("covers every service", () => {
    expect(cases.map((entry) => entry.service.key).sort()).toEqual(
      services.map((service) => service.key).sort(),
    );
  });

  for (const entry of cases) {
    describe(entry.service.key, () => {
      it("emits the same head tags for the same options", async () => {
        expect(entry.options.length).toBeGreaterThan(0);
        for (const options of entry.options) {
          const legacyTags = await injectedHeadTags(
            entry.legacy.plugin as never,
            options,
          );
          const tags = entry.service.headTags(options as never);

          expect(tags).toEqual(requote(legacyTags, entry.quoting));
          expect(
            await injectedHeadTags(entry.service.plugin as never, options),
          ).toEqual(tags);
        }
      });

      it("accepts the same options", () => {
        expect(entry.options.length).toBeGreaterThan(0);
        for (const options of entry.options) {
          expect(
            validateWith(entry.service.validateOptions as never, options),
          ).toEqual(
            validateWith(entry.legacy.validateOptions as never, options),
          );
        }
      });

      it("rejects the same options with the same message", () => {
        expect(entry.invalid.length).toBeGreaterThan(0);
        for (const options of entry.invalid) {
          let legacyMessage: string | undefined;
          try {
            validateWith(entry.legacy.validateOptions as never, options);
          } catch (error) {
            legacyMessage = (error as Error).message;
          }

          expect(legacyMessage).toBeDefined();
          expect(() =>
            validateWith(entry.service.validateOptions as never, options),
          ).toThrow(legacyMessage);
        }
      });
    });
  }
});
