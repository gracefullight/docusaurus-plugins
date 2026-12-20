import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin, js } from "../define-tag-plugin";

// ? https://analytics.naver.com/management/mysites.html
export interface NaverAnalyticsOptions {
  siteId: string;
}

export type PluginOptions = NaverAnalyticsOptions;

export type Options = Partial<PluginOptions>;

export const naverAnalytics = defineTagPlugin({
  key: "naverAnalytics",
  name: "@gracefullight/docusaurus-plugin-scripts/naver-analytics",
  preconnect: "https://wcs.naver.net",
  schema: Joi.object<NaverAnalyticsOptions>({
    siteId: Joi.string().required(),
  }),
  tags: (options) => [
    {
      attributes: {
        async: true,
        src: "https://wcs.naver.net/wcslog.js",
      },
      tagName: "script",
    },
    {
      innerHTML: js`if(!wcs_add) var wcs_add = {};
            wcs_add["wa"] = ${options.siteId};
            if(window.wcs) {
              wcs_do();
            }`,
      tagName: "script",
    },
  ],
});

export default naverAnalytics.plugin;

export const validateOptions = naverAnalytics.validateOptions;
