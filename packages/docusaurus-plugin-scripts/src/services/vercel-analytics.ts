import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin } from "../define-tag-plugin";

export interface VercelAnalyticsOptions {
  mode?: string;
}

export type PluginOptions = VercelAnalyticsOptions;

export type Options = Partial<PluginOptions>;

const scriptDomain = "https://va.vercel-scripts.com";

export const vercelAnalytics = defineTagPlugin({
  key: "vercelAnalytics",
  name: "@gracefullight/docusaurus-plugin-scripts/vercel-analytics",
  preconnect: scriptDomain,
  schema: Joi.object<VercelAnalyticsOptions>({
    mode: Joi.string(),
  }),
  tags: (options) => {
    // ? https://github.com/vercel/analytics/blob/main/packages/web/src/generic.ts
    const isDevelopment =
      options.mode && ["development", "test"].includes(options.mode);
    const scriptPath = `/v1/script${isDevelopment ? ".debug" : ""}.js`;

    return [
      {
        attributes: {
          "data-sdkn": "@vercel/analytics",
          "data-sdkv": "1.1.2",
          defer: true,
          src: `${scriptDomain}${scriptPath}`,
        },
        tagName: "script",
      },
    ];
  },
});

export default vercelAnalytics.plugin;

export const validateOptions = vercelAnalytics.validateOptions;
