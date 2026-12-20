import type {
  HtmlTagObject,
  LoadContext,
  OptionValidationContext,
  Plugin,
  ValidationSchema,
} from "@docusaurus/types";

/**
 * How a service is described once. The same definition backs the service's
 * subpath plugin and its key in the combined plugin.
 */
export interface TagPluginDefinition<
  TKey extends string,
  TOptions extends object,
> {
  /** Key of this service in the combined plugin's options. */
  key: TKey;
  /** Plugin name when the service is loaded through its subpath. */
  name: string;
  /** Origin the browser should connect to early. Emitted as the first tag. */
  preconnect: string;
  /** Joi schema for this service's options. */
  schema: ValidationSchema<TOptions>;
  /**
   * Head tags after the preconnect link, built from validated options. Put
   * option values in only through the `js` and `url` template tags.
   */
  tags(options: TOptions): HtmlTagObject[];
}

export interface TagPlugin<TKey extends string, TOptions extends object> {
  readonly key: TKey;
  readonly name: string;
  readonly schema: ValidationSchema<TOptions>;
  /** This service's head tags inside the combined plugin, if its key is set. */
  combinedHeadTags(
    options: {
      readonly [Key in TKey]?: TOptions;
    },
  ): HtmlTagObject[];
  /** All head tags for validated options, preconnect link first. */
  headTags(options: TOptions): HtmlTagObject[];
  /** The subpath's default export. */
  plugin(context: LoadContext, options: TOptions): Promise<Plugin>;
  /** The subpath's `validateOptions` export. */
  validateOptions(
    context: OptionValidationContext<Partial<TOptions>, TOptions>,
  ): TOptions;
}

export function defineTagPlugin<TKey extends string, TOptions extends object>(
  definition: TagPluginDefinition<TKey, TOptions>,
): TagPlugin<TKey, TOptions> {
  const headTags = (options: TOptions): HtmlTagObject[] => [
    {
      attributes: {
        href: definition.preconnect,
        rel: "preconnect",
      },
      tagName: "link",
    },
    ...definition.tags(options),
  ];

  return {
    combinedHeadTags(options) {
      const serviceOptions: TOptions | undefined = options[definition.key];
      return serviceOptions === undefined ? [] : headTags(serviceOptions);
    },
    headTags,
    key: definition.key,
    name: definition.name,
    async plugin(_context, options) {
      return {
        injectHtmlTags() {
          return {
            headTags: headTags(options),
          };
        },
        name: definition.name,
      };
    },
    schema: definition.schema,
    validateOptions({ options, validate }) {
      return validate(definition.schema, options);
    },
  };
}

const SCRIPT_ESCAPES: Readonly<Record<string, string>> = {
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
  "&": "\\u0026",
  "<": "\\u003c",
  ">": "\\u003e",
};

const SCRIPT_UNSAFE_CHARACTERS = /[&<>\u2028\u2029]/g;

/**
 * Turns a value into a JavaScript literal that is safe inside an inline
 * `<script>`: JSON, with the characters that could end the script element or
 * break the line escaped.
 */
export function toScriptLiteral(value: unknown): string {
  const json = JSON.stringify(value);
  if (json === undefined) {
    throw new TypeError(`Cannot put ${String(value)} into an inline script.`);
  }
  return json.replace(
    SCRIPT_UNSAFE_CHARACTERS,
    (character) => SCRIPT_ESCAPES[character],
  );
}

/**
 * Template tag for inline script code. Every interpolated value becomes a
 * literal through `toScriptLiteral`, so a string is quoted and escaped:
 * js`fbq('init', ${"123"});` gives `fbq('init', "123");`.
 */
export function js(
  strings: TemplateStringsArray,
  ...values: readonly unknown[]
): string {
  return values.reduce<string>(
    (code, value, index) => code + toScriptLiteral(value) + strings[index + 1],
    strings[0],
  );
}

/**
 * Template tag for URLs. Every interpolated value is encoded as one URI
 * component, so it cannot add a path segment, query parameter or fragment.
 */
export function url(
  strings: TemplateStringsArray,
  ...values: readonly (number | string)[]
): string {
  return values.reduce<string>(
    (address, value, index) =>
      address + encodeURIComponent(value) + strings[index + 1],
    strings[0],
  );
}
