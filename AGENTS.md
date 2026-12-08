# AGENTS.md

Rules for AI agents in this repository. Read `README.md` for the project structure and `conventions.md` for naming and content rules.

## Project

- This is a static personal site and digital garden, made with Eleventy 3 and Liquid.
- There is no server at runtime. Server-side solutions usually do not work. The site gets data (for example GitHub repositories) only at build time.
- Commands:
  - `npm install`: install the dependencies.
  - `npm start`: start a local server.
  - `npm run build`: build the site into `_site/`.

## How to work

- If you are not sure, ask the user. A question is better than a wrong guess.
- Make the smallest change that solves the problem. First look at how the code solves a similar problem.
- Do not add files, components or packages without approval from the user.
- Change only the code that the task needs. Do not change formatting or names in other code.
- Think about risks when you write code: security, privacy, accessibility and changes that can break a page.

## Git, pull requests and issues

The names below follow the FDND conventions: https://docs.fdnd.nl/conventies.html

- Make a branch from `dev`. Pull requests go to `dev`. Pull requests go to `main` only for a hotfix or an emergency repair. A push to `main` deploys the site.
- A change to documentation only (for example `README.md`, `AGENTS.md` or `conventions.md`) can go directly to `dev` as one commit, without a pull request. Ask the user first.
- Branch names use Conventional Branch: `<type>/<description>`, in lowercase English with hyphens. Types: `feat/`, `fix/`, `hotfix/`, `release/`, `chore/`. Add the issue number as `issue-123`, for example `feat/issue-7-new-homepage`.
- An AI agent starts its branch name with its own prefix: `claude/`, `copilot/`, `cursor/` or `codex/`, and `ai/` for other agents. For example `claude/issue-6-agentic-ready`.
- Commit messages and pull request titles use Conventional Commits: `type(scope): description #issue`. The scope is optional. Add the issue number when there is an issue.
  - Types: `feat`, `fix`, `build`, `chore`, `ci`, `docs`, `perf`, `refactor`, `style`, `test`.
  - Use `feat` for a new feature, also a visual one. Use `fix` for a bug, also a layout or style problem. Use `style` only for code formatting (tabs, empty lines).
  - The description tells what changes in the behaviour. Write it in the imperative: "create", not "created".
- Issue titles use the same form, without the issue number. For example `feat(blog): create a filter`.
- Keep pull requests small: one subject in each pull request.
- Write pull requests, issues, commit messages and code comments in English. Use ASD-STE100 (Simplified Technical English): short sentences, active voice, one meaning for each word.
- A pull request uses `.github/pull_request_template.md`: the issue, the solution and the proof. Add screenshots for visual changes.
- An issue gives the problem, then the criteria as a checklist.
- Do not commit `_site/`. CI builds it. Do not edit files in `_site/`.

## HTML, CSS and JavaScript

- Use HTML and CSS first. Use JavaScript only when HTML and CSS cannot do it. The pages have no JavaScript now.
- Use semantic HTML. Use ARIA as little as possible. When you need ARIA, the HTML is often not correct.
- Use one `h1` on each page, and headings in the correct order. Give each image an alt text.
- The default page language is `nl`. Set `lang: en` in the front matter of an English page.
- Use BEM class names in flat form, for example `.wikis__filter` and `.button--primary`. Use native CSS nesting. There is no CSS build step (no PostCSS or Sass).
- Use the design tokens in `src/css/style.css` (`--spacing-*`, colours, font sizes). Do not use loose values.
- Do not use `!important`. If you need it, fix the specificity.
- Do not use inline CSS, unless it saves much code. CSS that a template makes goes in a `{% css %}` block (see the wiki filter).
- Motion is opt-in. Put each animation, transition and smooth scroll in `@media (prefers-reduced-motion: no-preference)`, next to its rule.
- Put features that are not Baseline in `@supports`, and keep a fallback that people can use.
- Each page must work with only a keyboard. The focus must always be visible.

## Security and privacy

- Do not read, show or commit `.env` files or other secrets.
- Template output is escaped by default (`outputEscape: "escape"`). Use `| raw` only for HTML that the site makes itself, for example rendered markdown. Do not use it for data from an API.
- Do not load assets from other hosts (no CDN, no Google Fonts). Copy them from `node_modules` with a passthrough copy.
- Add a dependency only when the platform cannot do the work. Pin GitHub Actions to a commit SHA.

## Content

- Write posts and tags as `conventions.md` tells. Write tags in lowercase. A tag with different capitals makes a second filter button (issue #3).
- When data can fail (for example the GitHub API), show a message to the user. See "Fallbacks" in `conventions.md`.

## How it fits together

These parts connect over more than one file:

1. **Layouts:** a page sets `layout`, `title`, `summary` or `description`, `lang` and `stylesheets` in its front matter. `src/_includes/wiki-layout.liquid` adds the wiki stylesheets and uses `src/_includes/base.liquid`. `base.liquid` makes the `<head>` and adds the header.
2. **Wiki filter:** the `wikiTags` collection in `eleventy.config.js` gives one radio button for each tag in `src/index.liquid`. The same loop writes one CSS rule for each tag in a `{% css %}` block. Eleventy puts these rules in `/bundle/<hash>.css`, and `base.liquid` links that file. Each rule compares the tag slug with the `data-tags` of the cards.
3. **GitHub projects:** `src/_data/github.js` gets the repositories at build time. In CI it uses `GITHUB_TOKEN` for a higher rate limit. When the request fails, it returns `[]`, and the home page shows "No projects found".
4. **Menu:** the mobile menu is a `popover`. Anchor positioning puts it below `.navigation`. `:popover-open` sets the open state.
5. **Self-hosted assets:** `eleventy.config.js` copies the Inter font and the Prism theme from `node_modules`.

## Check before a pull request

- `npm run build` passes.
- Test in a browser at 390 px and 1280 px wide.
- Test one time with reduced motion on, and one time with only the keyboard.
