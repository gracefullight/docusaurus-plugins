import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin, url } from "../define-tag-plugin";

export interface BaiduAnalyticsOptions {
  siteId: string;
}

export type PluginOptions = BaiduAnalyticsOptions;

export type Options = Partial<PluginOptions>;

export const baiduAnalytics = defineTagPlugin({
  key: "baiduAnalytics",
  name: "@gracefullight/docusaurus-plugin-scripts/baidu-analytics",
  preconnect: "https://hm.baidu.com",
  schema: Joi.object<BaiduAnalyticsOptions>({
    siteId: Joi.string().required(),
  }),
  tags: (options) => [
    {
      attributes: {
        async: true,
        src: url`https://hm.baidu.com/hm.js?${options.siteId}`,
      },
      tagName: "script",
    },
    {
      innerHTML: "if (!window._hmt) window._hmt = [];",
      tagName: "script",
    },
  ],
});

export default baiduAnalytics.plugin;

export const validateOptions = baiduAnalytics.validateOptions;
