# Commitline

[![Build and test](https://github.com/noldova-com/commitline/actions/workflows/build-and-test.yml/badge.svg?branch=main)](https://github.com/noldova-com/commitline/actions/workflows/build-and-test.yml)
[![License: MIT](https://badgen.net/static/license/MIT/blue)](LICENSE)

Commitline is a desktop Git client.
It opens a Git repository and shows its history, changes and branches, keeps a list of recent repositories, and shows them side by side on its Dashboard: each one's branch, sync state and changes.
It works with repositories hosted on GitHub and Azure DevOps, and has a terminal and checkpoints, copies of a folder's files taken before a discard so it can be undone, beside the repository.

Commitline runs on Windows and Linux, on x64 and ARM64, and on macOS, on both Apple Silicon and Intel.
To report a bug or ask for a change, open an issue in this repository, as the organization's [contributing guide](https://github.com/noldova-com/.github/blob/main/CONTRIBUTING.md) says.
Report a security problem privately, as its [security policy](https://github.com/noldova-com/.github/blob/main/SECURITY.md) says.

## Installing

Each release's installers are in [noldova-com/downloads](https://github.com/noldova-com/downloads/releases), tagged `commitline-<version>`.
An installed Commitline checks for updates at its own update feed and installs them.

## How it is built

Commitline is an app on [Noldova Desktop](https://github.com/noldova-com/desktop).
`app/package.json` declares it under `desktop`: the product's identity and the modules it runs, its own module, `@noldova/commitline`, then `@noldova/git` with its GitHub and Azure DevOps modules, `@noldova/terminal` and `@noldova/checkpoints`.
The app has no Git logic of its own: the Git modules run inside other apps too, and each app only arranges them.

- `src/noldova.commitline/` is Commitline's module, `@noldova/commitline`: its declaration, `module.json`, and its window part, which comes from `@noldova/commitline.window`.
- `src/noldova.commitline.window/` is that window part: its welcome page, with the recent repositories and the Dashboard, and its Open repository command, compiled as an Angular package.
- `src/noldova.commitline.docs/` is the documentation site, with its own packages and lockfile.
- `app/` is the Commitline app on Noldova Desktop, with this repository's module, and its [README](app/README.md) says what it holds.
- `scripts/` builds and checks the packages, installs and builds the app, builds and tests the documentation site from `scripts/docs/`, and holds `npm run set-version`, which a release runs.

## Building from source

Commitline needs Node.js 26.14.0 and npm 11.21.3, as `package.json` says under `engines`.

```bash
npm ci
npm run build
npm test
```

`npm ci` installs the exact versions the root's `package-lock.json` records, for the root and for the Angular project in `src/`, where the window part compiles and its specs run; `npm run build` builds every package under `src/` into an archive in `_packages/`, and runs that `npm ci` itself first when the root has no `node_modules`, and `npm test` runs every check.

The scripts in `scripts/` check a value's type or absence with the checks `@noldova/context.core` adds to `Object`, such as `Object.isNull`, `Object.isUndefined` and `Object.isString`, and each script that calls them imports `@noldova/context.core`.
The exceptions are `scripts/installs/root-install.ts`, which `npm run build` runs before that install, and `scripts/set-version.ts` with the files it imports, which a release runs before `npm ci`, so they write their checks out and import only Node's own modules, as the Pre-install imports check makes sure.

## Starting the app

After the build above, one command starts the Commitline app on this checkout's packages:

```bash
npm start
```

It runs `npm run install:app`, then `npm run build:app`, then starts the app with `npm start` in `app/`, passing on the arguments that follow `npm start --`.
`app/package.json` names its window app, `app/src/noldova.commitline.window.app/`, among its `workspaces`, so the app has one lockfile, `app/package-lock.json`, and one `node_modules`.
`app/package.json` pins `@noldova/commitline` at the root `package.json`'s version, as Noldova Desktop's build requires of a module's package, and Noldova Desktop's and other packages at exact versions; `app/package-lock.json` resolves each of this checkout's 2 Commitline packages to its archive, such as `file:../_packages/noldova-commitline.window-<version>.tgz`, the file `npm run build` packs, without a checksum.
`npm run install:app` requires the lockfile, a current build and that pin, then installs the app with `npm ci --legacy-peer-deps --ignore-scripts` in `app/`, and fails when the install put a package in `app/node_modules` that `app/package-lock.json` doesn't lock at the version, source and checksum it installed; otherwise it runs `npm run install:window` there.
`npm run lock:app` writes `app/package-lock.json` from a temporary copy of `app/`'s manifests, lockfile and `.npmrc`, with the Commitline archives; a change to the app's dependencies needs `npm run lock:app` and a commit of the lockfile, and `npm run relock:app` installs the root, builds and then runs `lock:app`.
`npm run build:app` builds the app with `npm run build` in `app/`, `npm run package:app` packages it for this machine with `npm run package` there, and `npm run package:smoke` installs, starts and quits that package.

After `npm ci`, `npm run install:docs` installs the [documentation site](#documentation-site)'s own packages, `npm run build:docs` builds the site, and `npm run test:docs` builds and tests it.

## Documentation site

Commitline's documentation site, for people who use the app, is the private package `src/noldova.commitline.docs`, served at commitline.noldova.dev.
It isn't one of the root's workspaces: it has its own lockfile, `src/noldova.commitline.docs/package-lock.json`, and its own `node_modules`, so it can take a newer UI kit and Angular than the app.
`npm run install:docs` installs exactly what that lockfile records, and `npm run lock:docs` writes it again after a change to the site's dependencies.
The scripts that build and check the site are in `scripts/docs/` and use the root's packages, so both installs are needed.
Its shell is the UI kit's for a documentation site, from `@noldova/ui.components.angular/site/docs` with the kit's `styles/site-docs.css`: the menu and the bar that opens it on a phone, the page, the search, the list of the page's sections and the links between pages.
The scripts and the checks follow TeamRun's documentation site.
What stays Commitline's own is its content and settings: its pages and their groups, its Licences and Website privacy pages, the links and texts of the header and the footer, the page titles and share tags, the redirect from the old Release notes address, and its visit counter's host and token.
Where TeamRun's code goes against the organization's standards, Commitline's follows the standards instead: its code holds no comments, its product values stay in `src/resources.ts`, no member is public only for its tests, and a missing value is checked with `Object.isNull`.
Its header and footer are the UI kit's site header and footer for a documentation site, with Commitline's glyph, on light and on dark, its wordmark, favicon and home-screen icon from `@noldova/brand`, which `angular.json` copies into the site's `brand/` folder, the header staying opaque while the page scrolls and showing the latest version [CHANGELOG.md](CHANGELOG.md) names as released, or none before the first release, and the kit's theme switch; the footer is the website's own, with Commitline's trademark notice as its fine print; below 48rem a bar under the header opens the menu of pages, apart from the header's own menu.
Each page is a Markdown file in `src/noldova.commitline.docs/src/pages/`, and `src/app/models/docs-catalog.ts` lists every page the menu plans, in its order and its six groups, from Start to Reference; a planned page is on the site, in the menu and the search once its Markdown file is there, and the pages link only to pages that are; its Changelog, `src/pages/changelog.md`, holds each release's notes for people who use the app, newest first, and the website's Changelog link opens it.
A page shows the app with a screenshot, `![<what it shows>](/screenshots/<name>.png)`, from `src/noldova.commitline.docs/public/screenshots/`: each is taken at twice its size, in the light mode, beside its twin in the dark mode, `<name>-dark.png`, which the page shows instead in the dark mode, and hides when it doesn't load.
The documents check fails when a page names a screenshot that isn't there, or one without its dark twin.
The screenshots show the app on macOS with made-up repositories and people, and no account signed in, so the pages for GitHub, Azure DevOps, Work items and a signed-in Accounts and hosts have none.
`npm run screenshots:docs` takes them all again, on a Mac after `npm run build`, `npm run install:app` and `npm run build:app`: it builds the made-up repositories in `/Users/Shared/Projects`, which must be missing or hold only an earlier run's repositories, starts the app, sets each scene up from the default layout, and writes the screenshots over the old ones, with what each window said in `_build/screenshots`; names after `--` take only the screenshots that start with them.
Until [CHANGELOG.md](CHANGELOG.md) names a release, the build adds a line to the Changelog saying no version is out yet, with a link to Download; the first release's notes replace it with no change to the code.
For local work, once `npm run build:docs` has written the pages the site reads, `npx ng serve` in `src/noldova.commitline.docs` serves it at http://127.0.0.1:4303/ and serves each code change again; a page's Markdown needs `npm run build:docs` again.
A page kept off the site until it is ready waits in `src/noldova.commitline.docs/drafts/`, outside the menu, the search and the build.
The site loads the UI kit's `styles/kit-without-symbol-font.css` rather than its whole Material Symbols font, and serves its own subset holding only the glyphs its pages and the kit's parts it imports draw, `public/assets/fonts/material-symbols-<sha8>.woff2`, built by the `@noldova/ui.components.angular/symbols` tool of the kit the root installs and recorded in `public/assets/licenses/README.txt`; after adding an icon, `npm run symbols` in `src/noldova.commitline.docs` builds it again.
`npm run build:docs` builds the static, prerendered site into `_build/docs/browser`, and `npm run test:docs` installs Playwright's headless Chromium, as the Angular tests do, runs its tests with coverage, checks their JSON report, `_build/docs-tests.json`, so that every spec file reported and no two tests share a name, checks that the subset matches its record and the icons the site draws, then opens every page the menu links and fails on a page that draws a glyph the subset lacks or loads another copy of the font.
Each page must be served, read without scripts, with its own share tags, written when the build prerenders it: `og:title` and `twitter:title` equal to its title, `og:description` and `twitter:description` equal to its description, `og:url` its address on commitline.noldova.dev, `og:type` `website`, `twitter:site` `@noldova`, and the large card, `twitter:card` `summary_large_image`, the same `og:image` and `twitter:image` on commitline.noldova.dev with `og:image:width` 2400 and `og:image:height` 1260, and the same `og:image:alt` and `twitter:image:alt`; the image they name must be a 2400 × 1260 PNG in the built site.
The card, `src/noldova.commitline.docs/public/assets/commitline-docs-social-2.png`, is drawn by `npm run social-card:docs` on Linux after `npm ci` and `npm run install:docs`: headless Chromium renders Commitline's glyph and wordmark from `@noldova/brand`, the words in the UI kit's fonts and colours, and the app capture `src/noldova.commitline.docs/screenshots/social-card-window.png`, at 1200 × 630 and twice that scale.
A changed card gets a new file name, with `og:image` and `twitter:image` naming it, since X keeps a card for about a week per address.

The site counts visits to its production, commitline.noldova.dev, with Cloudflare Web Analytics, which sets no cookie and stores nothing in the browser.
`VisitCounter`, started once as the app starts, adds Cloudflare's beacon, `https://static.cloudflareinsights.com/beacon.min.js`, to the page's head as a deferred script with the site's token, from the site's own script in the browser and on that host only: the prerendered pages hold no script of Cloudflare's, and the sandbox and local runs load none.
The host, the beacon's address and the token, which every page that loads the beacon publishes, are values in `src/resources.ts`, beside the site's other values.

The "Docs" workflow, `.github/workflows/docs.yml`, runs on each push to `main`: it builds the site with the organization's shared `docs-image.yml`, pinned at the `.github` repository's v2.61.0, running `npm ci --no-audit --no-fund && npm run install:docs && npm run build:docs`, into the image `ghcr.io/noldova-com/commitline-angular-docs`, tagged with the commit, then moves the image's `latest` label to it, which the sandbox follows.
Its nginx settings are the folder `src/noldova.commitline.docs/deploy/nginx`, the shared `nginx.conf` and `headers.conf` with one change: `/release-notes` and `/release-notes/`, the Changelog's old address, answer 308 to `/changelog`, keeping the query, as the website redirects its own paths.
The site check's server, `scripts/docs/docs-site-server.ts`, answers the same, and its test checks that it and `nginx.conf` name the same redirects.

The "Deploy" workflow, `.github/workflows/deploy.yml`, run on `main` with `staging` or `production` and a Commitline release tag, such as `commitline-0.0.1`, reads that release in noldova-com/downloads, takes the commit its "Built from" line names, checks that `main` holds it, finds the image tagged with that commit, waits on the `deploy-staging` or `deploy-production` environment, and moves that label to it; it refuses to run while the environment doesn't exist, since a run would create it unprotected:

```sh
gh workflow run deploy.yml -f environment=staging -f tag=commitline-<version>
```

It runs on its own after each release: once Release Commitline in noldova-com/releases has published, it sends this repository the `commitline-released` repository dispatch with the release's tag, and "Deploy the release", `.github/workflows/deploy-release.yml`, runs "Deploy" for staging, then for production only once staging has passed.
Starting it by hand, as above, deploys a release again or moves a label back.

## Checks

Every pull request runs "Check / Linked issue", which needs the pull request to name the issue it resolves, and "Build and test", which calls the organization's shared workflow: the build and `npm test` on Linux x64, Windows x64 and macOS arm64, and on all six targets for every push to `main`, with the Angular tests and the app's install and build in jobs of their own on the other targets; the documentation site's tests in a Linux x64 job; and, through Noldova Desktop's packaging workflow, a package of the app for Linux x64, unsigned, which it installs, starts and quits.
`npm test` reads the repository first: its documents, license headers, comments, test waits, mocks, field order, names, GitHub configuration, dependency pins, OnPush strategies, pre-install imports and version file; then it builds the packages and runs their tests with coverage, the Angular specs, the type check and the scripts' tests.

## Versions and releases

`version.json` holds the version, and `npm run set-version -- <major.minor.patch> [<released commit>]` moves it to a newer one in every file that holds it: `version.json`, `package.json`, `src/package.json`, `app/package.json`, the window app's `package.json`, `src/noldova.commitline/module.json` and both lockfiles.
It also names the version over the entries of `CHANGELOG.md`'s "Unreleased" section, or with a released commit, over only the entries that commit's changelog held, and refuses a release whose section names nothing.
Noldova builds, signs and publishes each release with Noldova Desktop's release workflow, which builds the packages and the app in `app/` and runs `npm run set-version` with the release's version in each build.
Alongside it, a release adds its notes for people who use the app to the documentation site's Changelog, `src/noldova.commitline.docs/src/pages/changelog.md`, newest first: `## <version>`, an italic date line, a one-line summary, then points that each start in bold.
They go in the pull request that names the version in CHANGELOG.md, since the docs tests require the page's top version to be the latest one CHANGELOG.md names as released.

## License

Commitline's code is licensed under the [MIT License](LICENSE).

It includes third-party material under its own licenses:

| What | Where | License | Obligations |
|---|---|---|---|
| The en-US spelling dictionary, from SCOWL | `assets/dictionaries/` | The SCOWL license, in `assets/dictionaries/en-US-SCOWL.txt`, and the dictionaries' terms in `assets/dictionaries/HUNSPELL-DICTIONARIES-COPYING.txt` | Every copy keeps the copyright notices and the license text. |
| The fonts and icons of the window | `@noldova/ui.components.angular`, bundled into the window | Their own licenses, which [its README](https://github.com/noldova-com/ui-components#license) lists | As their licenses say. |
| Git, which the app ships for its checkpoints | `@noldova/checkpoints.git.<platform>-<arch>` | GPL-2.0 and other licenses; the app's license notice lists them | Each release's notes in [noldova-com/downloads](https://github.com/noldova-com/downloads/releases) link the upstream source. |
| The app's npm packages | `package-lock.json` | Their own licenses, which their packages carry | As their licenses say. |

Angular, Azure DevOps, Electron, Git, GitHub, Linux, macOS, Node.js, npm, Windows and the other product names used here are names of their owners.

## Trademarks

The code is under the MIT License, while the names "Commitline" and "Noldova" and their logos are not: the MIT License grants no right to them.
A build from this code that is published by anyone but Noldova uses another name and its own logo.
