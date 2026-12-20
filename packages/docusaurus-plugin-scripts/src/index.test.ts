import type { Options } from "./index";

import { describe, expect, it } from "vitest";
import scripts, { validateOptions } from "./index";
import { services } from "./registry";
import { channelio } from "./services/channelio";
import { clarity } from "./services/clarity";
import { naverAnalytics } from "./services/naver-analytics";
import { yandexMetrica } from "./services/yandex-metrica";
import { HOSTILE_VALUE, injectedHeadTags, validateWith } from "./test-utils";

const sampleOptions: Required<Options> = {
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

describe("combined plugin", () => {
  it("is named after the package", async () => {
    const plugin = await scripts({} as never, {});

    expect(plugin.name).toBe("@gracefullight/docusaurus-plugin-scripts");
    expect(services.map((service) => service.name)).not.toContain(plugin.name);
  });

  it("injects nothing when no service is set", async () => {
    expect(validateWith(validateOptions, {})).toEqual({ id: "default" });
    expect(await injectedHeadTags(scripts, {})).toEqual([]);
  });

  it("injects the tags of every service that is set, in registry order", async () => {
    // Built from entries so the keys stay out of registry order.
    const options = validateWith(
      validateOptions,
      Object.fromEntries([
        ["naverAnalytics", { siteId: "site-id" }],
        ["clarity", { projectId: "project-id" }],
        ["channelio", { pluginKey: "plugin-key" }],
      ]),
    );

    expect(await injectedHeadTags(scripts, options)).toEqual([
      ...channelio.headTags({ pluginKey: "plugin-key" }),
      ...clarity.headTags({ projectId: "project-id" }),
      ...naverAnalytics.headTags({ siteId: "site-id" }),
    ]);
  });

  it("gives each service the same tags as its subpath plugin", async () => {
    const options = validateWith(validateOptions, sampleOptions);
    const subpathTags = [];
    for (const service of services) {
      subpathTags.push(
        ...(await injectedHeadTags(
          service.plugin as never,
          sampleOptions[service.key],
        )),
      );
    }

    expect(await injectedHeadTags(scripts, options)).toEqual(subpathTags);
  });

  it("accepts every service key with that service's options", () => {
    expect(Object.keys(sampleOptions).sort()).toEqual(
      services.map((service) => service.key).sort(),
    );
    expect(validateWith(validateOptions, sampleOptions)).toEqual({
      ...sampleOptions,
      id: "default",
    });
  });

  it("rejects unknown keys", () => {
    expect(() =>
      validateWith(validateOptions, {
        clarity: { projectId: "project-id" },
        googleAnalytics: { trackingID: "G-123" },
      }),
    ).toThrow('"googleAnalytics" is not allowed');
  });

  it("validates each key with that service's schema", () => {
    expect(() => validateWith(validateOptions, { clarity: {} })).toThrow(
      '"clarity.projectId" is required',
    );
    expect(() =>
      validateWith(validateOptions, {
        clarity: { projectId: "project-id", siteId: "site-id" },
      }),
    ).toThrow('"clarity.siteId" is not allowed');
    expect(() =>
      validateWith(validateOptions, { yandexMetrica: { counterId: "12345" } }),
    ).toThrow('"yandexMetrica.counterId" must be a number');
    expect(() =>
      validateWith(validateOptions, {
        sentry: { publicKey: "key", tracesSampleRate: 2 },
      }),
    ).toThrow('"sentry.tracesSampleRate" must be less than or equal to 1');
    expect(() =>
      validateWith(validateOptions, { naverAnalytics: "site-id" }),
    ).toThrow('"naverAnalytics" must be of type object');
  });

  it("treats a key set to undefined as off", async () => {
    const options = validateWith(validateOptions, {
      clarity: { projectId: "project-id" },
      yandexMetrica: undefined,
    });

    expect(await injectedHeadTags(scripts, options)).toEqual(
      clarity.headTags({ projectId: "project-id" }),
    );
    expect(yandexMetrica.combinedHeadTags(options)).toEqual([]);
  });

  it("escapes option values in the combined form too", async () => {
    const options = validateWith(validateOptions, {
      chatra: { chatraId: HOSTILE_VALUE },
      clarity: { projectId: HOSTILE_VALUE },
    });

    const tags = await injectedHeadTags(scripts, options);

    expect(tags).toHaveLength(4);
    for (const tag of tags) {
      expect(tag.innerHTML ?? "").not.toMatch(/<\/?script/i);
    }
  });
});
