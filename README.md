# 11ty Garden

Digital Garden built with Eleventy (11ty), Liquid templates, Markdown wiki posts, and plain CSS with native nesting and BEM naming.

## In this project

This project is a personal Digital Garden / blog site containing the following:

- The homepage shows a profile section, GitHub repositories, and filterable wiki cards.
- Wiki posts are written in Markdown and converted to HTML by Eleventy plugins.
- Every page uses one shared base layout, built with Liquid templates.
- Styling uses a BEM-inspired class architecture in plain CSS, without a build step.
- Pages have no client-side JavaScript: the mobile menu and the wiki filter work with HTML and CSS only.

## Tech Stack

- Static site generator: `@11ty/eleventy`
- Templating: Liquid (`.liquid`)
- Content format: Markdown (`.md`)
- Markdown engine / converter: `markdown-it`
- Syntax highlighting: `@11ty/eleventy-plugin-syntaxhighlight` + `prism-svelte`, theme from `prism-themes`
- CSS: plain CSS with native nesting, copied as-is (no PostCSS)
- Font: Inter (regular and italic), self-hosted from `@fontsource-variable/inter`
- Data source: GitHub REST API via Eleventy data file (`src/_data/github.js`)
- Environment variables: `dotenv`
- Hosting: GitHub Pages, built and deployed by GitHub Actions

## Project Structure

```text
11ty-garden/
	eleventy.config.js          # Eleventy: plugins, markdown, passthrough copies, CSS bundle, collections
	AGENTS.md                   # Rules for AI agents (see "Working with AI agents")
	CLAUDE.md                   # Loads AGENTS.md for Claude Code
	conventions.md              # Naming and content conventions
	.claude/settings.json       # Claude Code settings for this project
	.github/
		workflows/static.yml      # Builds the site and deploys it to GitHub Pages
		pull_request_template.md  # Issue, solution, proof
	src/
		index.liquid              # Home page
		styleguide.liquid         # Local styleguide and component examples
		_includes/
			base.liquid             # Shared layout: <head>, header and <main> for every page
			header.liquid           # Reusable navigation component
			wiki-layout.liquid      # Layout for wiki markdown pages (uses base.liquid)
			icons/link.liquid       # Reusable icon partial
		_data/
			github.js               # Fetches GitHub repositories at build time
			meta.js                 # Site metadata (URL, title, description)
		wiki/
			*.md                    # Wiki posts (markdown content)
			wiki.11tydata.json      # Applies wiki layout + wiki tag to all posts
		css/
			style.css               # Global tokens/utilities/components
			home.css                # Home page sections and animations
			wiki.css                # Wiki page typography/content styles
		assets/images/            # Images, copied as-is
```

## How Markdown Conversion Works

Markdown conversion is configured in `eleventy.config.js` with `markdown-it`:

- `html: true`: allows raw HTML inside markdown
- `breaks: true`: converts line breaks into `<br>` behavior
- `linkify: true`: auto-detects plain URLs and turns them into links

The markdown engine is then registered through:

```js
eleventyConfig.setLibrary("md", md);
```

## Templates and Layout Strategy

Every page renders through `src/_includes/base.liquid`. It writes the `<head>`, the header and the `<main>` element. A page controls it with front matter:

- `layout`: `base.liquid`, or `wiki-layout.liquid` for wiki posts
- `title`: page title, shown as "Title · Colin de Groot"
- `summary` or `description`: meta description
- `lang`: page language, `nl` by default; English pages set `lang: en`
- `stylesheets`: extra stylesheets for that page, for example `/css/home.css`

`src/_includes/wiki-layout.liquid` adds the wiki stylesheets and then uses `base.liquid`.

Wiki markdown pages inherit defaults from `src/wiki/wiki.11tydata.json`:

- `layout: "wiki-layout.liquid"`
- `tags: "wiki"`

This means every markdown file in `src/wiki/` is automatically:

1. Rendered through the wiki layout
2. Included in the `wiki` collection

## Collections and Filtering

Custom collections/filters in `eleventy.config.js`:

- `filterByTag` filter: returns only items containing a specific tag
- `wikiTags` collection: extracts unique tags from all wiki items (excluding the base `wiki` tag)

Those tags are used on the homepage to generate filter buttons dynamically. The filter needs no JavaScript: the buttons are radio buttons, and the same loop writes a CSS rule per tag (in a `{% css %}` block) that uses `:has()` to hide the cards without the chosen tag. Eleventy's CSS bundle collects those rules into a separate stylesheet, linked in `base.liquid`, so a new tag gets a working filter button automatically.

## Syntax Highlighting

Code blocks in markdown are highlighted via Eleventy syntax highlight plugin.

- Plugin: `@11ty/eleventy-plugin-syntaxhighlight`
- Extra language support: `prism-svelte`
- Theme CSS: `prism-themes`, copied from `node_modules` to `/css/prism.css` at build time

Important convention for authors:

- Use lowercase language identifiers in fenced code blocks (examples: `css`, `js`, `svelte`).

## CSS Architecture (BEM)

The CSS follows a BEM-style naming strategy described in `conventions.md`:

- Block example: `.navigation`
- Element example: `.navigation__item`
- Modifier example: `.button--primary`

Every block, element and modifier is written out as its own class (`.navigation__item`, not `&__item`), so each class can be found with a search. Native CSS nesting (Baseline since December 2023) is used for states, pseudo-elements, context and media queries, for example `&:hover`, `&::before`, `.navigation:has(.navigation__menu:popover-open) &` and a nested `@media`. Native nesting cannot glue selector text together, so `&__item` does not work without a preprocessor.

- CSS custom properties: design tokens for spacing, colors, type scale, borders, shadows
- No `!important`: a specificity problem is fixed in the selectors
- Motion is opt-in: every animation, transition and smooth scroll sits in `@media (prefers-reduced-motion: no-preference)`, next to its own rule

## Other Techniques Used

- Progressive enhancement with `@supports` for experimental CSS features
- Responsive navigation menu without JavaScript: on mobile the link list is a popover opened by a button (`popovertarget`), positioned under the bar with anchor positioning
- Cross-document view transitions between pages, only for visitors who did not ask for reduced motion
- Template output is escaped by default (`outputEscape: "escape"`); only rendered markdown is output with `| raw`
- API fallback behavior in `src/_data/github.js`: returns `[]` on errors/rate limit
- Passthrough copy for static assets (`src/assets`)
- Self-hosted third-party assets: the Inter font (`@fontsource-variable/inter`) and the Prism theme are copied from `node_modules`, so visitors make no requests to Google Fonts or a CDN
- Optional local wiki sync before dev/build via `npm run update-wiki`

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. (Optional) Add environment variables

Create a `.env` file in the project root:

```env
GITHUB_TOKEN=your_github_token
URL=http://localhost:8080
```

- `GITHUB_TOKEN` increases GitHub API reliability and rate limit headroom.
- `URL` is used by metadata and should be updated for deployment.

### 3. Start local development

```bash
npm run start
```

### 4. Build production output

```bash
npm run build
```

Generated files are written to `_site/`. This folder is not committed: GitHub Actions builds it.

## Deployment

The workflow in `.github/workflows/static.yml` builds the site with `npm ci` and `npm run build`:

- A push to `main` builds the site and deploys `_site/` to GitHub Pages (custom domain: colindegroot.nl).
- A pull request, or a manual run from another branch, only builds the site, as a check. Only `main` deploys.
- The build uses the workflow's own `GITHUB_TOKEN` for a higher GitHub API rate limit.
- The actions are pinned to a commit SHA.

## Workflow

Names follow the [FDND conventions](https://docs.fdnd.nl/conventies.html):

- Work happens on a branch from `dev`. Pull requests go to `dev`; `dev` goes to `main` later. Only a hotfix or an emergency repair goes to `main` directly.
- A change to documentation only can go directly to `dev` as one commit, without a pull request.
- Branch names: `<type>/<description>` with the issue number, for example `feat/issue-7-new-homepage`. AI agents use their own prefix, for example `claude/issue-6-agentic-ready`.
- Commit messages and pull request titles: [Conventional Commits](https://www.conventionalcommits.org/), `type(scope): description #issue`, for example `feat(blog): create a filter #2`.
- Issue titles use the same form, without the issue number.
- One subject per pull request, so each pull request stays small.
- Pull requests follow `.github/pull_request_template.md`: the issue, the solution and the proof (screenshots for visual changes).
- Issues give the problem and the criteria as a checklist.
- Pull requests, issues, commit messages and code comments are written in English, in the style of ASD-STE100 (Simplified Technical English).

## Working with AI agents

AI agents help in this project with security checks, code reviews and more complex tasks, such as refactors and research. A person reviews and merges every change, through a pull request to `dev`.

- `AGENTS.md` holds the rules for all agents: workflow, HTML/CSS/JS rules, security and how the parts connect over more than one file. Most agent tools read this file.
- `CLAUDE.md` loads `AGENTS.md` for Claude Code.
- `.claude/settings.json` holds the Claude Code settings for this project. It blocks reading `.env` files, allows the build commands without a prompt and turns off the Claude attribution in commits and pull requests. Other tools do not read this file.
- Personal settings go in `.claude/settings.local.json` or `CLAUDE.local.md`. Git ignores them, and also the agent worktrees in `.claude/worktrees/`.

## Content Conventions

From `conventions.md`:

- Keep wiki/blog markdown filenames lowercase with dashes (kebab-case)
- Keep collection tags lowercase for consistent filtering
- Include front matter in markdown posts (title, tags, summary)
- Prefer robust fallbacks and clear error handling when integrations fail
