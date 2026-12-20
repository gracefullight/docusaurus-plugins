import { Joi } from "@docusaurus/utils-validation";
import { defineTagPlugin, js } from "../define-tag-plugin";

export interface GitterOptions {
  room: string;
}

export type PluginOptions = GitterOptions;

export type Options = Partial<PluginOptions>;

export const gitter = defineTagPlugin({
  key: "gitter",
  name: "@gracefullight/docusaurus-plugin-scripts/gitter",
  preconnect: "https://sidecar.gitter.im",
  schema: Joi.object<GitterOptions>({
    room: Joi.string().required(),
  }),
  tags: (options) => [
    {
      innerHTML: js`((window.gitter = {}).chat = {}).options = {
              room: ${options.room}
            };`,
      tagName: "script",
    },
    {
      attributes: {
        async: true,
        src: "https://sidecar.gitter.im/dist/sidecar.v1.js",
      },
      tagName: "script",
    },
  ],
});

export default gitter.plugin;

export const validateOptions = gitter.validateOptions;
