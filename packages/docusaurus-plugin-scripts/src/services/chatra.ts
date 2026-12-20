import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin, js } from "../define-tag-plugin";

export interface ChatraOptions {
  chatraId: string;
}

export type PluginOptions = ChatraOptions;

export type Options = Partial<PluginOptions>;

export const chatra = defineTagPlugin({
  key: "chatra",
  name: "@gracefullight/docusaurus-plugin-scripts/chatra",
  preconnect: "https://call.chatra.io",
  schema: Joi.object<ChatraOptions>({
    chatraId: Joi.string().required(),
  }),
  tags: (options) => [
    {
      innerHTML: js`(function(d, w, c) {
              w.ChatraID = ${options.chatraId};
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
});

export default chatra.plugin;

export const validateOptions = chatra.validateOptions;
