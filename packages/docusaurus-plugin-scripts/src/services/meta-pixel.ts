import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin, js } from "../define-tag-plugin";

export interface MetaPixelOptions {
  pixelId: string;
}

export type PluginOptions = MetaPixelOptions;

export type Options = Partial<PluginOptions>;

export const metaPixel = defineTagPlugin({
  key: "metaPixel",
  name: "@gracefullight/docusaurus-plugin-scripts/meta-pixel",
  preconnect: "https://connect.facebook.net",
  schema: Joi.object<MetaPixelOptions>({
    pixelId: Joi.string().required(),
  }),
  tags: (options) => [
    {
      innerHTML: js`!function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', ${options.pixelId});
            fbq('track', 'PageView');`,
      tagName: "script",
    },
  ],
});

export default metaPixel.plugin;

export const validateOptions = metaPixel.validateOptions;
