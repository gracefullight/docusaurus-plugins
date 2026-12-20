import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin, js } from "../define-tag-plugin";

// ? https://channel.io/user-chat
export interface ChannelioOptions {
  pluginKey: string;
}

export type PluginOptions = ChannelioOptions;

export type Options = Partial<PluginOptions>;

export const channelio = defineTagPlugin({
  key: "channelio",
  name: "@gracefullight/docusaurus-plugin-scripts/channelio",
  preconnect: "https://cdn.channel.io",
  schema: Joi.object<ChannelioOptions>({
    pluginKey: Joi.string().required(),
  }),
  tags: (options) => [
    {
      innerHTML: js`(function() {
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
              "pluginKey": ${options.pluginKey}
            });`,
      tagName: "script",
    },
  ],
});

export default channelio.plugin;

export const validateOptions = channelio.validateOptions;
