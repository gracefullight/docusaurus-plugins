import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin, js, url } from "../define-tag-plugin";

export interface SentryOptions {
  publicKey: string;
  lazy?: boolean;
  tracesSampleRate?: number;
}

export type PluginOptions = SentryOptions;

export type Options = Partial<PluginOptions>;

export const sentry = defineTagPlugin({
  key: "sentry",
  name: "@gracefullight/docusaurus-plugin-scripts/sentry",
  preconnect: "https://js.sentry-cdn.com",
  schema: Joi.object<SentryOptions>({
    lazy: Joi.bool(),
    publicKey: Joi.string().required(),
    tracesSampleRate: Joi.number().min(0).max(1),
  }),
  tags: (options) => [
    {
      attributes: {
        crossOrigin: "anonymous",
        "data-lazy": options.lazy === false ? "no" : "yes",
        src: url`https://js.sentry-cdn.com/${options.publicKey}.min.js`,
      },
      tagName: "script",
    },
    {
      innerHTML: js`Sentry.onLoad(function() {
              Sentry.init({
                tracesSampleRate: ${options.tracesSampleRate ?? 1}
              });
            });`,
      tagName: "script",
    },
  ],
});

export default sentry.plugin;

export const validateOptions = sentry.validateOptions;
