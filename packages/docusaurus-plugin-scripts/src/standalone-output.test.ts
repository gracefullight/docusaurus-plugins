/**
 * The head tags the standalone packages (1.x, now removed from this
 * repository) emitted for the given options, and the validation errors they
 * reported. The tags were recorded from those packages' sources. Every
 * service must keep producing them, with one deliberate difference: option
 * values are now escaped, so a value that sat in single quotes, or Intercom's
 * unquoted app ID, now sits in double quotes (`quoting`, as [standalone, now]).
 */
import type { HtmlTagObject } from "@docusaurus/types";

import { describe, expect, it } from "vitest";
import { services } from "./registry";
import { injectedHeadTags, validateWith } from "./test-utils";

interface StandaloneRecord {
  invalid: { message: string; options: object }[];
  key: (typeof services)[number]["key"];
  outputs: { options: object; tags: HtmlTagObject[] }[];
  /** The standalone package the service replaces. */
  package: string;
  quoting?: [string, string][];
}

const standalone: StandaloneRecord[] = [
  {
    invalid: [
      {
        message: '"siteId" is required',
        options: {},
      },
      {
        message: '"siteId" must be a string',
        options: {
          siteId: 1,
        },
      },
    ],
    key: "baiduAnalytics",
    outputs: [
      {
        options: {
          siteId: "0123abcd",
        },
        tags: [
          {
            attributes: {
              href: "https://hm.baidu.com",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            attributes: {
              async: true,
              src: "https://hm.baidu.com/hm.js?0123abcd",
            },
            tagName: "script",
          },
          {
            innerHTML: "if (!window._hmt) window._hmt = [];",
            tagName: "script",
          },
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-baidu-analytics",
  },
  {
    invalid: [
      {
        message: '"pluginKey" is required',
        options: {},
      },
      {
        message: '"other" is not allowed',
        options: {
          other: true,
          pluginKey: "key",
        },
      },
    ],
    key: "channelio",
    outputs: [
      {
        options: {
          pluginKey: "plugin-key",
        },
        tags: [
          {
            attributes: {
              href: "https://cdn.channel.io",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            innerHTML: `(function() {
              var w = window;
              if (w.ChannelIO) {
                return (window.console.error || window.console.log || function(){})('ChannelIO script included twice.');
              }
              var ch = function() {
                ch.c(arguments);
              };
              ch.q = [];
              ch.c = function(args) {
                ch.q.push(args);
              };
              w.ChannelIO = ch;
              function l() {
                if (w.ChannelIOInitialized) {
                  return;
                }
                w.ChannelIOInitialized = true;
                var s = document.createElement('script');
                s.type = 'text/javascript';
                s.async = true;
                s.src = 'https://cdn.channel.io/plugin/ch-plugin-web.js';
                s.charset = 'UTF-8';
                var x = document.getElementsByTagName('script')[0];
                x.parentNode.insertBefore(s, x);
              }
              if (document.readyState === 'complete') {
                l();
              } else if (window.attachEvent) {
                window.attachEvent('onload', l);
              } else {
                window.addEventListener('DOMContentLoaded', l, false);
                window.addEventListener('load', l, false);
              }
            })();
            ChannelIO('boot', {
              "pluginKey": "plugin-key"
            });`,
            tagName: "script",
          },
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-channelio",
  },
  {
    invalid: [
      {
        message: '"chatraId" is required',
        options: {},
      },
    ],
    key: "chatra",
    outputs: [
      {
        options: {
          chatraId: "chatra-id",
        },
        tags: [
          {
            attributes: {
              href: "https://call.chatra.io",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            innerHTML: `(function(d, w, c) {
              w.ChatraID = 'chatra-id';
              var s = d.createElement('script');
              w[c] = w[c] || function() {
                (w[c].q = w[c].q || []).push(arguments);
              };
              s.async = true;
              s.src = 'https://call.chatra.io/chatra.js';
              if (d.head) d.head.appendChild(s);
          })(document, window, 'Chatra');`,
            tagName: "script",
          },
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-chatra",
    quoting: [["'chatra-id'", '"chatra-id"']],
  },
  {
    invalid: [
      {
        message: '"projectId" is required',
        options: {},
      },
      {
        message: '"projectId" must be a string',
        options: {
          projectId: 123,
        },
      },
    ],
    key: "clarity",
    outputs: [
      {
        options: {
          projectId: "project-id",
        },
        tags: [
          {
            attributes: {
              href: "https://www.clarity.ms",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            innerHTML: `(function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "project-id");`,
            tagName: "script",
          },
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-microsoft-clarity",
  },
  {
    invalid: [
      {
        message: '"token" is required',
        options: {},
      },
    ],
    key: "cloudflareAnalytics",
    outputs: [
      {
        options: {
          token: "token",
        },
        tags: [
          {
            attributes: {
              href: "https://static.cloudflareinsights.com",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            attributes: {
              "data-cf-beacon": '{"token":"token"}',
              defer: true,
              src: "https://static.cloudflareinsights.com/beacon.min.js",
            },
            tagName: "script",
          },
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-cloudflare-analytics",
  },
  {
    invalid: [
      {
        message: '"room" is required',
        options: {},
      },
    ],
    key: "gitter",
    outputs: [
      {
        options: {
          room: "org/room",
        },
        tags: [
          {
            attributes: {
              href: "https://sidecar.gitter.im",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            innerHTML: `((window.gitter = {}).chat = {}).options = {
              room: 'org/room'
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
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-gitter",
    quoting: [["'org/room'", '"org/room"']],
  },
  {
    invalid: [
      {
        message: '"adClient" is required',
        options: {},
      },
    ],
    key: "googleAdsense",
    outputs: [
      {
        options: {
          adClient: "ca-pub-123",
        },
        tags: [
          {
            attributes: {
              href: "https://pagead2.googlesyndication.com",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            attributes: {
              async: true,
              crossOrigin: "anonymous",
              src: "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-123",
            },
            tagName: "script",
          },
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-google-adsense",
  },
  {
    invalid: [
      {
        message: '"appId" is required',
        options: {},
      },
    ],
    key: "intercom",
    outputs: [
      {
        options: {
          appId: "abc123",
        },
        tags: [
          {
            attributes: {
              href: "https://widget.intercom.io",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            innerHTML: `window.intercomSettings = {
              app_id: abc123
            };
            (function(){
              var w=window;var ic=w.Intercom;
              if(typeof ic==="function"){
                ic('reattach_activator');
                ic('update',w.intercomSettings);
              }else{
                var d=document;
                var i=function(){
                  i.c(arguments);
                };
                i.q=[];
                i.c=function(args){i.q.push(args);};
                w.Intercom=i;
                var l=function(){
                  var s=d.createElement('script');
                  s.type='text/javascript';
                  s.async=true;
                  s.src='https://widget.intercom.io/widget/abc123';
                  var x=d.getElementsByTagName('script')[0];
                  x.parentNode.insertBefore(s, x);};
                  if(document.readyState==='complete'){l();}
                  else if(w.attachEvent){w.attachEvent('onload',l);}
                  else{w.addEventListener('load',l,false);
                }
              }
            })();`,
            tagName: "script",
          },
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-intercom",
    quoting: [
      ["app_id: abc123", 'app_id: "abc123"'],
      [
        "'https://widget.intercom.io/widget/abc123'",
        '"https://widget.intercom.io/widget/abc123"',
      ],
    ],
  },
  {
    invalid: [
      {
        message: '"pixelId" is required',
        options: {},
      },
    ],
    key: "metaPixel",
    outputs: [
      {
        options: {
          pixelId: "1234567890",
        },
        tags: [
          {
            attributes: {
              href: "https://connect.facebook.net",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            innerHTML: `!function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '1234567890');
            fbq('track', 'PageView');`,
            tagName: "script",
          },
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-meta-pixel",
    quoting: [["'1234567890'", '"1234567890"']],
  },
  {
    invalid: [
      {
        message: '"siteId" is required',
        options: {},
      },
    ],
    key: "naverAnalytics",
    outputs: [
      {
        options: {
          siteId: "site-id",
        },
        tags: [
          {
            attributes: {
              href: "https://wcs.naver.net",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            attributes: {
              async: true,
              src: "https://wcs.naver.net/wcslog.js",
            },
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
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-naver-analytics",
  },
  {
    invalid: [
      {
        message: '"publicKey" is required',
        options: {},
      },
      {
        message: '"tracesSampleRate" must be greater than or equal to 0',
        options: {
          publicKey: "key",
          tracesSampleRate: -0.1,
        },
      },
      {
        message: '"tracesSampleRate" must be less than or equal to 1',
        options: {
          publicKey: "key",
          tracesSampleRate: 1.5,
        },
      },
      {
        message: '"lazy" must be a boolean',
        options: {
          lazy: "yes",
          publicKey: "key",
        },
      },
    ],
    key: "sentry",
    outputs: [
      {
        options: {
          publicKey: "public-key",
        },
        tags: [
          {
            attributes: {
              href: "https://js.sentry-cdn.com",
              rel: "preconnect",
            },
            tagName: "link",
          },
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
        ],
      },
      {
        options: {
          lazy: true,
          publicKey: "public-key",
          tracesSampleRate: 0,
        },
        tags: [
          {
            attributes: {
              href: "https://js.sentry-cdn.com",
              rel: "preconnect",
            },
            tagName: "link",
          },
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
                tracesSampleRate: 0
              });
            });`,
            tagName: "script",
          },
        ],
      },
      {
        options: {
          lazy: false,
          publicKey: "public-key",
          tracesSampleRate: 0.25,
        },
        tags: [
          {
            attributes: {
              href: "https://js.sentry-cdn.com",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            attributes: {
              crossOrigin: "anonymous",
              "data-lazy": "no",
              src: "https://js.sentry-cdn.com/public-key.min.js",
            },
            tagName: "script",
          },
          {
            innerHTML: `Sentry.onLoad(function() {
              Sentry.init({
                tracesSampleRate: 0.25
              });
            });`,
            tagName: "script",
          },
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-sentry",
  },
  {
    invalid: [
      {
        message: '"mode" must be a string',
        options: {
          mode: 1,
        },
      },
    ],
    key: "vercelAnalytics",
    outputs: [
      {
        options: {},
        tags: [
          {
            attributes: {
              href: "https://va.vercel-scripts.com",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            attributes: {
              "data-sdkn": "@vercel/analytics",
              "data-sdkv": "1.1.2",
              defer: true,
              src: "https://va.vercel-scripts.com/v1/script.js",
            },
            tagName: "script",
          },
        ],
      },
      {
        options: {
          mode: "production",
        },
        tags: [
          {
            attributes: {
              href: "https://va.vercel-scripts.com",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            attributes: {
              "data-sdkn": "@vercel/analytics",
              "data-sdkv": "1.1.2",
              defer: true,
              src: "https://va.vercel-scripts.com/v1/script.js",
            },
            tagName: "script",
          },
        ],
      },
      {
        options: {
          mode: "development",
        },
        tags: [
          {
            attributes: {
              href: "https://va.vercel-scripts.com",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            attributes: {
              "data-sdkn": "@vercel/analytics",
              "data-sdkv": "1.1.2",
              defer: true,
              src: "https://va.vercel-scripts.com/v1/script.debug.js",
            },
            tagName: "script",
          },
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-vercel-analytics",
  },
  {
    invalid: [
      {
        message: '"counterId" is required',
        options: {},
      },
      {
        message: '"counterId" must be a number',
        options: {
          counterId: "12345",
        },
      },
      {
        message: '"webvisor" must be a boolean',
        options: {
          counterId: 1,
          webvisor: "yes",
        },
      },
    ],
    key: "yandexMetrica",
    outputs: [
      {
        options: {
          counterId: 12_345,
        },
        tags: [
          {
            attributes: {
              href: "https://mc.yandex.ru",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            innerHTML: `(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
              m[i].l=1*new Date();
              for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
              k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
              (window, document, "script", "https://mc.yandex.ru/metrika/tag.js?id=12345", "ym");
            
              ym(12345, "init", {
                ssr: true,
                clickmap: true,
                trackLinks: true,
                accurateTrackBounce: true,
                webvisor: false
              });`,
            tagName: "script",
          },
        ],
      },
      {
        options: {
          counterId: 12_345,
          webvisor: true,
        },
        tags: [
          {
            attributes: {
              href: "https://mc.yandex.ru",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            innerHTML: `(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
              m[i].l=1*new Date();
              for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
              k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
              (window, document, "script", "https://mc.yandex.ru/metrika/tag.js?id=12345", "ym");
            
              ym(12345, "init", {
                ssr: true,
                clickmap: true,
                trackLinks: true,
                accurateTrackBounce: true,
                webvisor: true
              });`,
            tagName: "script",
          },
        ],
      },
      {
        options: {
          counterId: 12_345,
          webvisor: false,
        },
        tags: [
          {
            attributes: {
              href: "https://mc.yandex.ru",
              rel: "preconnect",
            },
            tagName: "link",
          },
          {
            innerHTML: `(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
              m[i].l=1*new Date();
              for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
              k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
              (window, document, "script", "https://mc.yandex.ru/metrika/tag.js?id=12345", "ym");
            
              ym(12345, "init", {
                ssr: true,
                clickmap: true,
                trackLinks: true,
                accurateTrackBounce: true,
                webvisor: false
              });`,
            tagName: "script",
          },
        ],
      },
    ],
    package: "@gracefullight/docusaurus-plugin-yandex-metrica",
  },
];

const servicesByKey = Object.fromEntries(
  services.map((service) => [service.key, service]),
);

/**
 * Applies `quoting` to the recorded tags. `missing` lists every `before` that
 * a tag's script did not contain, so the test can fail on a stale pair.
 */
function requote(
  tags: HtmlTagObject[],
  quoting: [string, string][] = [],
): { missing: string[]; tags: HtmlTagObject[] } {
  const missing: string[] = [];
  const requoted = tags.map((tag) => {
    if (tag.innerHTML === undefined) {
      return tag;
    }
    let innerHTML = tag.innerHTML;
    for (const [before, after] of quoting) {
      if (!innerHTML.includes(before)) {
        missing.push(before);
      }
      innerHTML = innerHTML.replaceAll(before, after);
    }
    return { ...tag, innerHTML };
  });
  return { missing, tags: requoted };
}

describe("same output as the standalone packages", () => {
  it("covers the 13 services that had a standalone package", () => {
    const keys = new Set(services.map((service) => service.key));

    expect(standalone).toHaveLength(13);
    expect(standalone.filter((record) => !keys.has(record.key))).toEqual([]);
  });

  describe.each(standalone)("$package", (record) => {
    const service = servicesByKey[record.key];

    it("emits the recorded head tags", async () => {
      expect(record.outputs.length).toBeGreaterThan(0);
      for (const { options, tags } of record.outputs) {
        const { missing, tags: expected } = requote(tags, record.quoting);

        expect(missing).toEqual([]);
        expect(service.headTags(options as never)).toEqual(expected);
        expect(
          await injectedHeadTags(service.plugin as never, options),
        ).toEqual(expected);
      }
    });

    it("accepts the recorded options", () => {
      expect(record.outputs.length).toBeGreaterThan(0);
      for (const { options } of record.outputs) {
        expect(validateWith(service.validateOptions as never, options)).toEqual(
          { ...options, id: "default" },
        );
      }
    });

    it("rejects invalid options with the recorded messages", () => {
      expect(record.invalid.length).toBeGreaterThan(0);
      for (const { message, options } of record.invalid) {
        expect(() =>
          validateWith(service.validateOptions as never, options),
        ).toThrow(message);
      }
    });
  });
});
