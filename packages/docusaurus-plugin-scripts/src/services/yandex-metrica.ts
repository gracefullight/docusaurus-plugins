import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin, js, url } from "../define-tag-plugin";

export interface YandexMetricaOptions {
  counterId: number;
  webvisor?: boolean;
}

export type PluginOptions = YandexMetricaOptions;

export type Options = Partial<PluginOptions>;

export const yandexMetrica = defineTagPlugin({
  key: "yandexMetrica",
  name: "@gracefullight/docusaurus-plugin-scripts/yandex-metrica",
  preconnect: "https://mc.yandex.ru",
  schema: Joi.object<YandexMetricaOptions>({
    counterId: Joi.number().required(),
    webvisor: Joi.bool(),
  }),
  tags: (options) => [
    {
      innerHTML: js`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
              m[i].l=1*new Date();
              for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
              k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
              (window, document, "script", ${url`https://mc.yandex.ru/metrika/tag.js?id=${options.counterId}`}, "ym");
            
              ym(${options.counterId}, "init", {
                ssr: true,
                clickmap: true,
                trackLinks: true,
                accurateTrackBounce: true,
                webvisor: ${options.webvisor ?? false}
              });`,
      tagName: "script",
    },
  ],
});

export default yandexMetrica.plugin;

export const validateOptions = yandexMetrica.validateOptions;
