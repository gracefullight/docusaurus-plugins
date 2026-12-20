import type {
  HtmlTagObject,
  LoadContext,
  OptionValidationContext,
  Plugin,
  Validate,
} from "@docusaurus/types";

import { normalizePluginOptions } from "@docusaurus/utils-validation";

/** Runs a plugin's `validateOptions` the way Docusaurus does. */
export function validateWith<In, Out>(
  validateOptions: (context: OptionValidationContext<In, Out>) => Out,
  options: unknown,
): Out {
  return validateOptions({
    options: options as In,
    validate: normalizePluginOptions as unknown as Validate<In, Out>,
  });
}

/** Creates a plugin instance and returns the head tags it injects. */
export async function injectedHeadTags<Options>(
  plugin: (context: LoadContext, options: Options) => Promise<Plugin>,
  options: Options,
): Promise<HtmlTagObject[]> {
  const instance = await plugin({} as LoadContext, options);
  const tags = instance.injectHtmlTags?.({ content: undefined });
  return (tags?.headTags ?? []) as HtmlTagObject[];
}

/** Option values that try to break out of a script, an attribute or a URL. */
export const HOSTILE_VALUE = `x'";</script><script>alert(1)</script>&a=b#c/d`;
