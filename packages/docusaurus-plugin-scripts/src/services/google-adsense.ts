import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin, url } from "../define-tag-plugin";

export interface GoogleAdsenseOptions {
  adClient: string;
}

export type PluginOptions = GoogleAdsenseOptions;

export type Options = Partial<PluginOptions>;

export const googleAdsense = defineTagPlugin({
  key: "googleAdsense",
  name: "@gracefullight/docusaurus-plugin-scripts/google-adsense",
  preconnect: "https://pagead2.googlesyndication.com",
  schema: Joi.object<GoogleAdsenseOptions>({
    adClient: Joi.string().required(),
  }),
  tags: (options) => [
    {
      attributes: {
        async: true,
        crossOrigin: "anonymous",
        src: url`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${options.adClient}`,
      },
      tagName: "script",
    },
  ],
});

export default googleAdsense.plugin;

export const validateOptions = googleAdsense.validateOptions;
