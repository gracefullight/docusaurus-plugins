import { Joi } from "@docusaurus/utils-validation";
import { describe, expect, it } from "vitest";
import { defineTagPlugin, js, toScriptLiteral, url } from "./define-tag-plugin";
import { HOSTILE_VALUE, injectedHeadTags, validateWith } from "./test-utils";

interface ExampleOptions {
  exampleId: string;
}

const example = defineTagPlugin({
  key: "example",
  name: "@gracefullight/docusaurus-plugin-scripts/example",
  preconnect: "https://cdn.example.com",
  schema: Joi.object<ExampleOptions>({
    exampleId: Joi.string().required(),
  }),
  tags: (options) => [
    {
      attributes: {
        async: true,
        src: url`https://cdn.example.com/tag.js?id=${options.exampleId}`,
      },
      tagName: "script",
    },
    {
      innerHTML: js`example('init', ${options.exampleId});`,
      tagName: "script",
    },
  ],
});

describe("toScriptLiteral", () => {
  it("writes strings, numbers and booleans as JavaScript literals", () => {
    expect(toScriptLiteral("abc")).toBe('"abc"');
    expect(toScriptLiteral(12_345)).toBe("12345");
    expect(toScriptLiteral(0.25)).toBe("0.25");
    expect(toScriptLiteral(true)).toBe("true");
    expect(toScriptLiteral(false)).toBe("false");
  });

  it("escapes characters that could close the script element", () => {
    const literal = toScriptLiteral("</script><!--&-->");

    expect(literal).toBe('"\\u003c/script\\u003e\\u003c!--\\u0026--\\u003e"');
    expect(literal).not.toMatch(/[<>&]/);
  });

  it("escapes quotes, backslashes and line terminators", () => {
    const value = `a"b'c\\d\ne\u2028f\u2029g`;
    const literal = toScriptLiteral(value);

    expect(literal).toBe('"a\\"b\'c\\\\d\\ne\\u2028f\\u2029g"');
    expect(JSON.parse(literal)).toBe(value);
  });

  it("keeps the value intact when read back", () => {
    expect(JSON.parse(toScriptLiteral(HOSTILE_VALUE))).toBe(HOSTILE_VALUE);
  });

  it("refuses values that have no JavaScript literal", () => {
    expect(() => toScriptLiteral(undefined)).toThrow(TypeError);
  });
});

describe("js", () => {
  it("turns every interpolated value into a literal", () => {
    expect(js`f(${"x"}, ${1}, ${false});`).toBe('f("x", 1, false);');
  });

  it("leaves the code around the values as written", () => {
    expect(js`if (!window.q) window.q = [];`).toBe(
      "if (!window.q) window.q = [];",
    );
  });
});

describe("url", () => {
  it("encodes every interpolated value as one URI component", () => {
    expect(url`https://cdn.example.com/${"a/b"}.js?id=${"c&d=e#f"}`).toBe(
      "https://cdn.example.com/a%2Fb.js?id=c%26d%3De%23f",
    );
  });

  it("keeps plain identifiers and numbers unchanged", () => {
    expect(url`https://cdn.example.com/tag.js?id=${"ca-pub-123"}&n=${42}`).toBe(
      "https://cdn.example.com/tag.js?id=ca-pub-123&n=42",
    );
  });
});

describe("defineTagPlugin", () => {
  it("puts the preconnect link before the service tags", () => {
    expect(example.headTags({ exampleId: "abc" })).toEqual([
      {
        attributes: { href: "https://cdn.example.com", rel: "preconnect" },
        tagName: "link",
      },
      {
        attributes: {
          async: true,
          src: "https://cdn.example.com/tag.js?id=abc",
        },
        tagName: "script",
      },
      {
        innerHTML: `example('init', "abc");`,
        tagName: "script",
      },
    ]);
  });

  it("builds a standalone plugin with the service name", async () => {
    const plugin = await example.plugin({} as never, { exampleId: "abc" });

    expect(plugin.name).toBe(
      "@gracefullight/docusaurus-plugin-scripts/example",
    );
    expect(
      await injectedHeadTags(example.plugin, { exampleId: "abc" }),
    ).toEqual(example.headTags({ exampleId: "abc" }));
  });

  it("validates standalone options with the service schema", () => {
    expect(validateWith(example.validateOptions, { exampleId: "abc" })).toEqual(
      { exampleId: "abc", id: "default" },
    );
    expect(() => validateWith(example.validateOptions, {})).toThrow(
      '"exampleId" is required',
    );
    expect(() =>
      validateWith(example.validateOptions, { exampleId: "abc", other: 1 }),
    ).toThrow('"other" is not allowed');
  });

  it("emits tags in the combined plugin only when its key is set", () => {
    expect(example.combinedHeadTags({})).toEqual([]);
    expect(example.combinedHeadTags({ example: { exampleId: "abc" } })).toEqual(
      example.headTags({ exampleId: "abc" }),
    );
  });

  it("escapes hostile option values in scripts and URLs", () => {
    const [, script, inline] = example.headTags({ exampleId: HOSTILE_VALUE });

    expect(script.attributes?.src).toBe(
      `https://cdn.example.com/tag.js?id=${encodeURIComponent(HOSTILE_VALUE)}`,
    );
    expect(inline.innerHTML).not.toMatch(/<\/script|<script/i);
    expect(inline.innerHTML).toBe(
      `example('init', ${toScriptLiteral(HOSTILE_VALUE)});`,
    );
  });
});
