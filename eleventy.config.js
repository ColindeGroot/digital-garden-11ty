import markdownIt from "markdown-it";
// import markdownItWikilinksPlugin from "markdown-it-wikilinks";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import { createRequire } from "module";
import postcss from "postcss";
import postcssNested from "postcss-nested";
import autoprefixer from "autoprefixer";

// markdown-it plugin converts [[Wiki Links]] to <a href="/wiki/wiki-links/">Wiki Links</a>
// const markdownItWikilinks = markdownItWikilinksPlugin({
//   baseURL: "/wiki/",
//   makeAllLinksAbsolute: true,
//   uriSuffix: "/",
//   postProcessPageName: (pageName) => {
//     return pageName.trim().toLowerCase().replace(/\s+/g, "-");
//   },
// });

export default function (eleventyConfig) {
  eleventyConfig.addBundle("css");
  // syntax plugin for code block styling (```<language> in markdown)
  eleventyConfig.addPlugin(syntaxHighlight, {
    init: ({ Prism }) => {
      globalThis.Prism = Prism;
      createRequire(import.meta.url)("prism-svelte");
    },
  });
  eleventyConfig.setLiquidOptions({
    jsTruthy: true,
    dynamicPartials: true,
    strictFilters: false,
    // escape every {{ }} by default; trusted HTML (rendered markdown) uses | raw
    outputEscape: "escape",
  });

  // markdown-it options for parsing markdown files in the wiki directory
  let mdOptions = {
    html: true,
    breaks: true,
    linkify: true,
  };

  //.use(markdownItWikilinks)
  let md = markdownIt(mdOptions);
  eleventyConfig.setLibrary("md", md);

  eleventyConfig.addPassthroughCopy("src/assets");
  // self-hosted third-party assets, no requests to Google or a CDN:
  // Inter (variable: weight + optical size) and the Prism code theme
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2":
      "assets/fonts/inter.woff2",
    "node_modules/prism-themes/themes/prism-vsc-dark-plus.css": "css/prism.css",
  });

  // postcss setup
  eleventyConfig.addTemplateFormats("css");
  eleventyConfig.addExtension("css", {
    outputFileExtension: "css",
    compile: async function (inputContent, inputPath) {
      const result = await postcss([postcssNested, autoprefixer]).process(
        inputContent,
        { from: inputPath },
      );
      return async () => result.css;
    },
  });

  eleventyConfig.addFilter("filterByTag", function (collection, tag) {
    if (!collection) return [];

    return collection.filter((item) => {
      const tags = item.data.tags || [];
      return tags.includes(tag);
    });
  });

  eleventyConfig.addCollection("wikiTags", function (wikiCollection) {
    const tagSet = new Set();

    wikiCollection.getFilteredByTag("wiki").forEach((item) => {
      const tags = item.data.tags || [];

      tags.forEach((tag) => {
        if (tag !== "wiki") {
          tagSet.add(tag);
        }
      });
    });

    return [...tagSet];
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
    },
  };
}
