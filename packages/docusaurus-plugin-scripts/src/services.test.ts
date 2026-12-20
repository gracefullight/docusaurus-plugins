import { describe, expect, it } from "vitest";
import { toScriptLiteral } from "./define-tag-plugin";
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
import {
  HOSTILE_VALUE,
  injectedHeadTags,
  SAMPLE_OPTIONS,
  validateWith,
} from "./test-utils";

const SCOPE = "@gracefullight/docusaurus-plugin-scripts";

function preconnect(href: string) {
  return { attributes: { href, rel: "preconnect" }, tagName: "link" };
}

describe("baiduAnalytics", () => {
  it("loads hm.js for the site", () => {
    expect(baiduAnalytics.headTags({ siteId: "0123abcd" })).toEqual([
      preconnect("https://hm.baidu.com"),
      {
        attributes: { async: true, src: "https://hm.baidu.com/hm.js?0123abcd" },
        tagName: "script",
      },
      { innerHTML: "if (!window._hmt) window._hmt = [];", tagName: "script" },
    ]);
  });
});

describe("channelio", () => {
  it("boots the messenger with the plugin key", () => {
    const [link, script] = channelio.headTags({ pluginKey: "plugin-key" });

    expect(link).toEqual(preconnect("https://cdn.channel.io"));
    expect(script.tagName).toBe("script");
    expect(script.innerHTML).toContain(
      "s.src = 'https://cdn.channel.io/plugin/ch-plugin-web.js';",
    );
    expect(script.innerHTML).toMatch(
      /ChannelIO\('boot', \{\n\s+"pluginKey": "plugin-key"\n\s+\}\);$/,
    );
  });
});

describe("chatra", () => {
  it("sets the Chatra ID before loading chatra.js", () => {
    const [link, script] = chatra.headTags({ chatraId: "chatra-id" });

    expect(link).toEqual(preconnect("https://call.chatra.io"));
    expect(script.innerHTML).toContain('w.ChatraID = "chatra-id";');
    expect(script.innerHTML).toContain(
      "s.src = 'https://call.chatra.io/chatra.js';",
    );
  });
});

describe("clarity", () => {
  it("passes the project ID to the Clarity snippet", () => {
    const [link, script] = clarity.headTags({ projectId: "project-id" });

    expect(link).toEqual(preconnect("https://www.clarity.ms"));
    expect(script.innerHTML).toContain(
      '})(window, document, "clarity", "script", "project-id");',
    );
  });
});

describe("cloudflareAnalytics", () => {
  it("loads the beacon with the token as JSON", () => {
    expect(cloudflareAnalytics.headTags({ token: "token" })).toEqual([
      preconnect("https://static.cloudflareinsights.com"),
      {
        attributes: {
          "data-cf-beacon": '{"token":"token"}',
          defer: true,
          src: "https://static.cloudflareinsights.com/beacon.min.js",
        },
        tagName: "script",
      },
    ]);
  });
});

describe("gitter", () => {
  it("sets the room before loading the sidecar", () => {
    expect(gitter.headTags({ room: "org/room" })).toEqual([
      preconnect("https://sidecar.gitter.im"),
      {
        innerHTML: `((window.gitter = {}).chat = {}).options = {
              room: "org/room"
            };`,
        tagName: "script",
      },
      {
        attributes: {
          async: true,
          src: "https://sidecar.gitter.im/dist/sidecar.v1.js",
        },
        tagName: "script",
      },
    ]);
  });
});

describe("googleAdsense", () => {
  it("loads adsbygoogle.js for the client", () => {
    expect(googleAdsense.headTags({ adClient: "ca-pub-123" })).toEqual([
      preconnect("https://pagead2.googlesyndication.com"),
      {
        attributes: {
          async: true,
          crossOrigin: "anonymous",
          src: "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-123",
        },
        tagName: "script",
      },
    ]);
  });
});

describe("intercom", () => {
  it("quotes the app ID in the settings and the widget URL", () => {
    const [link, script] = intercom.headTags({ appId: "abc123" });

    expect(link).toEqual(preconnect("https://widget.intercom.io"));
    expect(script.innerHTML).toMatch(
      /^window\.intercomSettings = \{\n\s+app_id: "abc123"\n\s+\};/,
    );
    expect(script.innerHTML).toContain(
      's.src="https://widget.intercom.io/widget/abc123";',
    );
  });
});

describe("metaPixel", () => {
  it("initialises the pixel and tracks a page view", () => {
    const [link, script] = metaPixel.headTags({ pixelId: "1234567890" });

    expect(link).toEqual(preconnect("https://connect.facebook.net"));
    expect(script.innerHTML).toContain(
      "'https://connect.facebook.net/en_US/fbevents.js');",
    );
    expect(script.innerHTML).toMatch(
      /fbq\('init', "1234567890"\);\n\s+fbq\('track', 'PageView'\);$/,
    );
  });
});

describe("naverAnalytics", () => {
  it("loads wcslog.js and sets the site ID", () => {
    expect(naverAnalytics.headTags({ siteId: "site-id" })).toEqual([
      preconnect("https://wcs.naver.net"),
      {
        attributes: { async: true, src: "https://wcs.naver.net/wcslog.js" },
        tagName: "script",
      },
      {
        innerHTML: `if(!wcs_add) var wcs_add = {};
            wcs_add["wa"] = "site-id";
            if(window.wcs) {
              wcs_do();
            }`,
        tagName: "script",
      },
    ]);
  });
});

describe("sentry", () => {
  it("loads the loader script lazily with a full sample rate by default", () => {
    expect(sentry.headTags({ publicKey: "public-key" })).toEqual([
      preconnect("https://js.sentry-cdn.com"),
      {
        attributes: {
          crossOrigin: "anonymous",
          "data-lazy": "yes",
          src: "https://js.sentry-cdn.com/public-key.min.js",
        },
        tagName: "script",
      },
      {
        innerHTML: `Sentry.onLoad(function() {
              Sentry.init({
                tracesSampleRate: 1
              });
            });`,
        tagName: "script",
      },
    ]);
  });

  it("follows lazy and tracesSampleRate", () => {
    const [, loader, init] = sentry.headTags({
      lazy: false,
      publicKey: "public-key",
      tracesSampleRate: 0.25,
    });

    expect(loader.attributes?.["data-lazy"]).toBe("no");
    expect(init.innerHTML).toContain("tracesSampleRate: 0.25");
  });
});

describe("vercelAnalytics", () => {
  it("loads the production script by default", () => {
    expect(vercelAnalytics.headTags({})).toEqual([
      preconnect("https://va.vercel-scripts.com"),
      {
        attributes: {
          "data-sdkn": "@vercel/analytics",
          "data-sdkv": "1.1.2",
          defer: true,
          src: "https://va.vercel-scripts.com/v1/script.js",
        },
        tagName: "script",
      },
    ]);
  });

  it("loads the debug script in development and test modes", () => {
    for (const mode of ["development", "test"]) {
      const [, script] = vercelAnalytics.headTags({ mode });
      expect(script.attributes?.src).toBe(
        "https://va.vercel-scripts.com/v1/script.debug.js",
      );
    }
    const [, script] = vercelAnalytics.headTags({ mode: "production" });
    expect(script.attributes?.src).toBe(
      "https://va.vercel-scripts.com/v1/script.js",
    );
  });
});

describe("yandexMetrica", () => {
  it("loads tag.js and initialises the counter", () => {
    const [link, script] = yandexMetrica.headTags({ counterId: 12_345 });

    expect(link).toEqual(preconnect("https://mc.yandex.ru"));
    expect(script.innerHTML).toContain(
      '(window, document, "script", "https://mc.yandex.ru/metrika/tag.js?id=12345", "ym");',
    );
    expect(script.innerHTML).toContain('ym(12345, "init", {');
    expect(script.innerHTML).toContain("webvisor: false");
  });

  it("turns on webvisor when asked", () => {
    const [, script] = yandexMetrica.headTags({
      counterId: 12_345,
      webvisor: true,
    });

    expect(script.innerHTML).toContain("webvisor: true");
  });
});

describe("every service", () => {
  it("has a unique key and a subpath plugin name", () => {
    const keys = services.map((service) => service.key);
    const names = services.map((service) => service.name);

    expect(new Set(keys).size).toBe(services.length);
    expect(new Set(names).size).toBe(services.length);
    for (const name of names) {
      expect(name).toMatch(new RegExp(`^${SCOPE}/[a-z]+(-[a-z]+)*$`));
    }
  });

  it("is exported as a normal plugin from its subpath module", async () => {
    expect(services.length).toBeGreaterThan(0);
    for (const service of services) {
      const subpath = service.name.slice(`${SCOPE}/`.length);
      const module = await import(`./services/${subpath}.ts`);

      expect(module.default).toBe(service.plugin);
      expect(module.validateOptions).toBe(service.validateOptions);
    }
  });

  it("rejects missing required options and unknown options", () => {
    const required = [
      [baiduAnalytics, "siteId"],
      [channelio, "pluginKey"],
      [chatra, "chatraId"],
      [clarity, "projectId"],
      [cloudflareAnalytics, "token"],
      [gitter, "room"],
      [googleAdsense, "adClient"],
      [intercom, "appId"],
      [metaPixel, "pixelId"],
      [naverAnalytics, "siteId"],
      [sentry, "publicKey"],
      [yandexMetrica, "counterId"],
    ] as const;

    // Every service except vercelAnalytics has a required option.
    expect(required).toHaveLength(12);
    for (const [service, option] of required) {
      expect(() => validateWith(service.validateOptions, {})).toThrow(
        `"${option}" is required`,
      );
    }
    // Joi stops at the first error, so the other options must be valid.
    for (const service of services) {
      expect(() =>
        validateWith(service.validateOptions, {
          ...SAMPLE_OPTIONS[service.key],
          notAnOption: true,
        }),
      ).toThrow('"notAnOption" is not allowed');
    }
  });

  it("keeps the option types of the standalone packages", () => {
    expect(() =>
      validateWith(yandexMetrica.validateOptions, { counterId: "12345" }),
    ).toThrow('"counterId" must be a number');
    expect(() =>
      validateWith(sentry.validateOptions, {
        publicKey: "key",
        tracesSampleRate: 2,
      }),
    ).toThrow('"tracesSampleRate" must be less than or equal to 1');
    expect(() =>
      validateWith(sentry.validateOptions, { lazy: "no", publicKey: "key" }),
    ).toThrow('"lazy" must be a boolean');
    expect(validateWith(vercelAnalytics.validateOptions, undefined)).toEqual({
      id: "default",
    });
  });

  it("injects the same tags through its subpath plugin", async () => {
    expect(
      await injectedHeadTags(clarity.plugin, { projectId: "project-id" }),
    ).toEqual(clarity.headTags({ projectId: "project-id" }));
  });
});

describe("hostile option values", () => {
  const stringServices = [
    [baiduAnalytics, { siteId: HOSTILE_VALUE }],
    [channelio, { pluginKey: HOSTILE_VALUE }],
    [chatra, { chatraId: HOSTILE_VALUE }],
    [clarity, { projectId: HOSTILE_VALUE }],
    [cloudflareAnalytics, { token: HOSTILE_VALUE }],
    [gitter, { room: HOSTILE_VALUE }],
    [googleAdsense, { adClient: HOSTILE_VALUE }],
    [intercom, { appId: HOSTILE_VALUE }],
    [metaPixel, { pixelId: HOSTILE_VALUE }],
    [naverAnalytics, { siteId: HOSTILE_VALUE }],
    [sentry, { publicKey: HOSTILE_VALUE }],
  ] as const;

  it("never let a value close or open a script element", () => {
    expect(stringServices).toHaveLength(11);
    for (const [service, options] of stringServices) {
      for (const tag of service.headTags(options as never)) {
        expect(tag.innerHTML ?? "").not.toMatch(/<\/?script/i);
      }
    }
  });

  it("put values into inline scripts as escaped string literals", () => {
    const literal = toScriptLiteral(HOSTILE_VALUE);

    expect(chatra.headTags({ chatraId: HOSTILE_VALUE })[1].innerHTML).toContain(
      `w.ChatraID = ${literal};`,
    );
    expect(
      metaPixel.headTags({ pixelId: HOSTILE_VALUE })[1].innerHTML,
    ).toContain(`fbq('init', ${literal});`);
    expect(
      naverAnalytics.headTags({ siteId: HOSTILE_VALUE })[2].innerHTML,
    ).toContain(`wcs_add["wa"] = ${literal};`);
  });

  it("encode values placed in URLs", () => {
    const encoded = encodeURIComponent(HOSTILE_VALUE);

    expect(
      baiduAnalytics.headTags({ siteId: HOSTILE_VALUE })[1].attributes?.src,
    ).toBe(`https://hm.baidu.com/hm.js?${encoded}`);
    expect(
      sentry.headTags({ publicKey: HOSTILE_VALUE })[1].attributes?.src,
    ).toBe(`https://js.sentry-cdn.com/${encoded}.min.js`);
    expect(intercom.headTags({ appId: HOSTILE_VALUE })[1].innerHTML).toContain(
      `s.src=${toScriptLiteral(`https://widget.intercom.io/widget/${encoded}`)};`,
    );
  });
});
