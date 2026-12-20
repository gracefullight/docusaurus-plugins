import type { ThemeConfig } from "@docusaurus/preset-classic";
import type { Config } from "@docusaurus/types";

const themeConfig: ThemeConfig = {
  navbar: {
    items: [
      {
        "aria-label": "GitHub repository",
        className: "header-github-link",
        href: "https://github.com/gracefullight/docusaurus-plugins",
        position: "right",
      },
    ],
    title: "docusaurus-plugins",
  },
};

// The 13 standalone script plugins were merged into
// @gracefullight/docusaurus-plugin-scripts. Their old pages redirect to the
// matching section of its page.
const mergedPluginSections: Record<string, string> = {
  "baidu-analytics": "baidu-analytics",
  channelio: "channelio",
  chatra: "chatra",
  "cloudflare-analytics": "cloudflare-web-analytics",
  gitter: "gitter",
  "google-adsense": "google-adsense",
  intercom: "intercom",
  "meta-pixel": "meta-pixel",
  "microsoft-clarity": "microsoft-clarity",
  "naver-analytics": "naver-analytics",
  sentry: "sentry",
  "vercel-analytics": "vercel-web-analytics",
  "yandex-metrica": "yandex-metrica",
};

const config: Config = {
  baseUrl: "/docusaurus-plugins/",
  // Ensure branch-based GH Pages deploys target the right branch
  deploymentBranch: "gh-pages",
  favicon: "img/favicon.ico",
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: "warn",
    },
  },
  onBrokenLinks: "throw",
  organizationName: "gracefullight",
  plugins: [
    "@gracefullight/docusaurus-plugin-copy-markdown",
    [
      "@docusaurus/plugin-client-redirects",
      {
        redirects: Object.entries(mergedPluginSections).map(
          ([name, section]) => ({
            from: `/plugins/docusaurus-plugin-${name}/`,
            to: `/plugins/docusaurus-plugin-scripts/#${section}`,
          }),
        ),
      },
    ],
  ],
  presets: [
    [
      "classic",
      {
        blog: {
          showReadingTime: true,
        },
        docs: {
          routeBasePath: "/",
          sidebarPath: "./sidebars.ts",
        },
        theme: {
          customCss: "./src/css/custom.css",
        },
      },
    ],
  ],
  projectName: "docusaurus-plugins",
  themeConfig,
  title: "docusaurus-plugins",
  // Set explicit trailingSlash for GitHub Pages to avoid redirect quirks
  trailingSlash: true,
  url: "https://gracefullight.github.io",
};

export default config;
