import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin } from "../define-tag-plugin";

export interface CloudflareAnalyticsOptions {
  token: string;
}

export type PluginOptions = CloudflareAnalyticsOptions;

export type Options = Partial<PluginOptions>;

export const cloudflareAnalytics = defineTagPlugin({
  key: "cloudflareAnalytics",
  name: "@gracefullight/docusaurus-plugin-scripts/cloudflare-analytics",
  preconnect: "https://static.cloudflareinsights.com",
  schema: Joi.object<CloudflareAnalyticsOptions>({
    token: Joi.string().required(),
  }),
  tags: (options) => [
    {
      attributes: {
        // Docusaurus escapes attribute values, and JSON keeps the token whole.
        "data-cf-beacon": JSON.stringify({ token: options.token }),
        defer: true,
        src: "https://static.cloudflareinsights.com/beacon.min.js",
      },
      tagName: "script",
    },
  ],
});

export default cloudflareAnalytics.plugin;

export const validateOptions = cloudflareAnalytics.validateOptions;
