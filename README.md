# Stash website

The website of [Stash](https://apps.apple.com/app/id6829719721), a free iPhone app for app ideas. It lives at [stash.prodstack.live](https://stash.prodstack.live).

One landing page, five text pages and a page for unknown addresses. Next.js builds them into plain files, and GitHub Pages serves the files. There is no server, no database and no analytics. Nothing is loaded from other servers.

## Run it

You need Node 22.18 or newer.

```sh
npm install
npm run dev        # http://localhost:3000, changes show at once
```

The name and the email address on the pages come from the environment. Without them you see “Jane Doe” and `support@example.com`. To set your own, copy `.env.example` to `.env.local`, which git ignores, and fill it in.

To see the real files the way GitHub Pages serves them:

```sh
npm run build      # writes out/
npm run serve      # http://localhost:4173
```

Every text page is in `out/` twice, as `privacy.html` for `/privacy` and as `privacy/index.html` for `/privacy/`. `scripts/after-build.mjs` writes the second one.

## Check it

`npm run check` runs all of these, in this order.

| Command             | What it does                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `npm run typecheck` | Types                                                                                         |
| `npm run lint`      | ESLint: promises nobody waits for, React’s hooks, unsafe types                                |
| `npm test`          | Unit tests: the exported text, the numbers on the page, the colours, the journey’s timeline    |
| `npm run build`     | The site, into `out/`                                                                         |
| `npm run budget`    | Weighs what a first visit downloads, and our own JavaScript                                   |
| `npm run e2e`       | Opens `out/` in a browser: every page, size and mode, and what the landing page does          |

The browser tests need a build first, and a browser once: `npx playwright install chromium`. To run only some of them: `npm run e2e -- journey` or `npm run e2e -- -g "Copy puts"`. Where that browser can’t be downloaded, name one that is there: `CHROMIUM=/path/to/chrome npm run e2e`. The same works for `npm run og`.

`npm run e2e:webkit` runs `pages`, `landing` and `journey` in Safari’s engine. It isn’t part of `npm run check`, and needs `npx playwright install webkit` once. On GitHub it only reports.

### What the browser tests look at

- `pages.spec.ts`: every page at 320, 390, 820, 1440 and 844 × 390, moving, standing still and without JavaScript, in light and dark. No complaints in the console, no request to another server, nothing that sticks out sideways, no jump while loading, nothing serious from axe, and everything you can tap is 44 × 44. Also addresses with a slash at the end, and which section the list on a text page marks.
- `landing.spec.ts`: what the landing page does. Save, tick, filter, switch, copy.
- `journey.spec.ts`: the landing page in motion, and the way out of it.
- `loading.spec.ts`: late or missing scripts, a tap on Save before they are there, and a slow connection.
- `edges.spec.ts`: what only happens to somebody who does something odd. Other alphabets, a window that changes in the middle, 400% zoom, large text, contrast themes, paper, a key or a second tap during a glide, an address bar that slides away, a keyboard that makes the window low.

The tests find things by their role and name, and take the words from `content/`. When you change a text, the tests change with it.

## Where things go

| Folder               | What is in it                                                                          |
| -------------------- | -------------------------------------------------------------------------------------- |
| `app/`               | One folder per address, the frame around all pages, and the fonts                      |
| `components/journey` | The first three scenes and what moves them                                             |
| `components/scenes`  | The other scenes of the landing page, from Pantry Pal to the last card                 |
| `components/app-ui`  | Parts of the app, rebuilt in HTML                                                      |
| `components/site`    | What every page shares: top bar, footer, buttons, toast, sheets                        |
| `content/`           | Every word and number on the site                                                      |
| `lib/`               | The visitor’s idea, light and dark, motion                                             |
| `styles/`            | `tokens.css` with every colour and size, `global.css` with the type styles             |
| `public/`            | Pictures and small files that are served as they are                                   |
| `scripts/`           | Tools, see below                                                                       |
| `tests/`             | `unit` and `e2e`                                                                       |

## Change a text

- **Landing page:** `content/landing.ts`, scene by scene. The facts card is in `content/facts.ts`.
- **The example project:** `content/project.ts`. “8 tools”, “49 words” and the exported text are counted from it.
- **Privacy, terms, support, delete account, impressum, 404:** `content/pages/`.
- **Links, address, App Store:** `content/site.ts`.
- **Name and email of who runs the site:** `OWNER_NAME` and `SUPPORT_EMAIL`, in `.env.local` and in the repository’s Actions variables.

Use curly quotes.

**When you change the privacy policy,** also change `privacyUpdated` in `content/site.ts`. It is the “Last updated” date on that page. Terms and “Delete your account” have theirs in their own files.

**When the app changes,** check what the site says about it. Every claim has to be true in the version that is in the App Store.

## Replace the screenshots

1. Take the six screens in light and in dark, 1206 × 2622, with Pantry Pal in them, at 9:41.
2. Put the twelve files in one folder: `overview`, `stack`, `links`, `features`, `notes` and `export`, each as `-light.png` and `-dark.png`. Two folders, `light` and `dark`, with `03-overview.png` and so on, work too.
3. Run `npm run shots -- path/to/folder`. It checks names and sizes, and changes nothing if one is wrong.
4. Read the descriptions in `content/shots.ts` against the new pictures.
5. Commit `public/shots` and `content/shots.ts`.

## Other scripts

| Command                | When you need it                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------- |
| `npm run og`           | After a change to the mark, the tokens or “What’s the idea?”. Makes the picture for shared links and the icons for tabs and home screens. |
| `npm run sprite`       | After adding an icon to the list in `scripts/sprite.mjs`                                            |
| `npm run launch-check` | After a build. Says what would be wrong to publish today.                                           |
| `npm run live-check`   | After publishing. Says whether the live site serves the files in `out/`.                            |

## How it goes live

With `LIVE` set to `yes`, every push to `main` runs the checks and publishes the same files that were checked (`.github/workflows/deploy.yml`). It stops before publishing while `npm run launch-check` has something to say. Afterwards it compares the live site with those files, one by one. Pull requests only run the checks. For a branch without one, start the **Check** workflow by hand. Safari’s engine has a workflow of its own (`.github/workflows/safari.yml`), and publishing doesn’t wait for it.

Every push and pull request is also searched for passwords and keys, in every commit, with [gitleaks](https://github.com/gitleaks/gitleaks). If it finds a real one, make it invalid first: deleting it in a new commit leaves it in the history. To run the same scan yourself: `gitleaks git --redact --verbose --log-opts="--diff-merges=first-parent HEAD" .`

GitHub Pages has to be set to **GitHub Actions**, and the domain is set in the repository’s settings. There is no `CNAME` file.

The build takes these from **Settings → Secrets and variables → Actions → Variables**:

| Variable        | What it does                                                                  |
| --------------- | ----------------------------------------------------------------------------- |
| `OWNER_NAME`    | The name on the legal pages. While it is missing, nothing is published.       |
| `SUPPORT_EMAIL` | The address on every page. While it is missing, nothing is published.         |
| `LIVE`          | The switch. Only `yes` publishes. Without it, pushes to `main` are only checked. |

## Licences

The full texts are in [public/licences.txt](public/licences.txt), which is published with the site. The font is Inter Tight (SIL Open Font License 1.1, see [fonts/OFL.txt](fonts/OFL.txt)). The icons are from Phosphor (MIT) and the marks from Simple Icons (CC0). Each mark belongs to its brand.
