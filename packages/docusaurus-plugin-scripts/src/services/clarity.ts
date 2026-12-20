import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin, js } from "../define-tag-plugin";

export interface ClarityOptions {
  projectId: string;
}

export type PluginOptions = ClarityOptions;

export type Options = Partial<PluginOptions>;

export const clarity = defineTagPlugin({
  key: "clarity",
  name: "@gracefullight/docusaurus-plugin-scripts/clarity",
  preconnect: "https://www.clarity.ms",
  schema: Joi.object<ClarityOptions>({
    projectId: Joi.string().required(),
  }),
  tags: (options) => [
    {
      innerHTML: js`(function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", ${options.projectId});`,
      tagName: "script",
    },
  ],
});

export default clarity.plugin;

export const validateOptions = clarity.validateOptions;
