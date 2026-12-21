# @gracefullight/docusaurus-plugin-copy-markdown

Add a single **Copy page as Markdown** button below the title on Docusaurus docs and blog pages. Copied content comes from the source markdown file with frontmatter removed.

## License

This package is licensed under the MIT + NO CLAUDE License (MITNC-1.0). See [LICENSE](./LICENSE).

## Installation

```bash
bun add @gracefullight/docusaurus-plugin-copy-markdown
```

## Usage

Add the plugin to your `docusaurus.config.ts`:

```typescript
export default {
  plugins: ["@gracefullight/docusaurus-plugin-copy-markdown"],
};
```

The button appears below the page title on docs and blog post pages that have a source markdown file.

### Customize the button label

By default, labels are **English** (`Copy page as Markdown`, `Copied!`). Override only when you need a fixed string for all locales:

```typescript
export default {
  plugins: [
    [
      "@gracefullight/docusaurus-plugin-copy-markdown",
      {
        buttonLabel: "Copy as Markdown",
        copiedLabel: "Copied!",
      },
    ],
  ],
};
```

The label is also used for the button's `aria-label` for screen readers. When set, it overrides locale translations.

## Internationalization

The plugin registers **English** default messages via Docusaurus `getDefaultCodeTranslationMessages`. Other locales override them in `i18n/[locale]/code.json`.

### 1. Enable i18n in Docusaurus

```typescript
export default {
  i18n: {
    defaultLocale: "en",
    locales: ["en", "ko"],
  },
};
```

### 2. Extract translation keys

```bash
bunx docusaurus write-translations
```

This writes keys into `i18n/[locale]/code.json`. The plugin uses:

| ID                         | Default (en)            |
| -------------------------- | ----------------------- |
| `copyMarkdown.buttonLabel` | `Copy page as Markdown` |
| `copyMarkdown.copiedLabel` | `Copied!`               |

### 3. Translate for each locale

```json
{
  "copyMarkdown.buttonLabel": {
    "message": "마크다운으로 페이지 복사"
  },
  "copyMarkdown.copiedLabel": {
    "message": "복사됨!"
  }
}
```

At runtime the client reads `@generated/codeTranslations` for the active locale.

### Override translations with plugin options

`buttonLabel` and `copiedLabel` in plugin options always win over `code.json` (useful for monolingual sites or fixed copy).

## Options

| Option                       | Type                            | Default       | Description                                                                |
| ---------------------------- | ------------------------------- | ------------- | -------------------------------------------------------------------------- |
| `stripFrontmatter`           | `boolean`                       | `true`        | Remove YAML frontmatter from copied content                                |
| `injectTitleFromFrontmatter` | `boolean`                       | `true`        | Prepend `# title` when the body has no leading heading                     |
| `buttonLabel`                | `string`                        | _(from i18n)_ | Visible button label; overrides locale translation                         |
| `copiedLabel`                | `string`                        | _(from i18n)_ | Success feedback label; overrides locale translation                       |
| `buttonClassName`            | `string`                        | `""`          | Additional CSS classes appended to the button (for theme-specific styling) |
| `buttonAlignment`            | `"left" \| "center" \| "right"` | `"right"`     | Horizontal alignment of the button below the page title                    |
| `includeDocs`                | `boolean`                       | `true`        | Process documentation pages                                                |
| `includeBlog`                | `boolean`                       | `true`        | Process blog posts                                                         |

## Behavior

- Reads `.md` / `.mdx` source files at build time through Docusaurus content plugins.
- Strips frontmatter and lightly cleans MDX imports and JSX comments from copied text.
- Finds the main page title (`<h1>`) and inserts the button next to it:
  - **Docs**: immediately after the `<h1>`.
  - **Blog**: after the whole post `<header>`, so the button sits below the author/date metadata (title → profile → button) instead of being wedged between the title and the profile.
- The button uses self-contained inline styles + a small injected stylesheet so it renders as a clean outlined button with the copy icon on the left, regardless of how heavily the host site customizes or resets native `<button>` styles.
- `buttonClassName` can still be used for additional theme-specific classes.
- Supports `buttonAlignment` (`left` | `center` | `right`) to control horizontal placement below the title.
- Copies processed markdown to the clipboard when clicked.

## Limitations

- Copied content reflects **source files**, not fully rendered MDX output.
- MDX-heavy pages may still contain JSX in copied text.
- The clipboard API requires HTTPS or `localhost`.
- Tag, archive, author, and search pages are excluded automatically.

## License

MIT
