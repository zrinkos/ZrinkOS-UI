<p align="center">
  <img src="https://raw.githubusercontent.com/FRANORDE/ZrinkOS/main/pjassets/zrinkos-banner.svg" alt="ZrinkOS" width="640">
</p>
<p align="center"><sub>(ZirinkOS is the pronounce)</sub></p>

# ZrinkOS-UI

**The ZrinkOS dashboard.**

> **Status: pre-alpha (0.1).** There is no installable ZrinkOS release yet.
> Do not use the upstream ReCasaOS install command expecting ZrinkOS.

This repository is **ZrinkOS-UI**, the dashboard fork of
[ReCasaOS/CasaOS-UI](https://github.com/ReCasaOS/CasaOS-UI), maintained by the
ZrinkOS project ([FRANORDE/ZrinkOS](https://github.com/FRANORDE/ZrinkOS)).
ReCasaOS/CasaOS-UI is a maintained continuation of
[IceWhaleTech/CasaOS-UI](https://github.com/IceWhaleTech/CasaOS-UI), and
descends from [alvins82's fork](https://github.com/alvins82/CasaOS-UI). The
dashboard is a Vue 3 single-page application served at the root of a ZrinkOS
box; it has no backend of its own and talks to the core services through the
Gateway.

- [ZrinkOS](https://github.com/zrinkos/ZrinkOS) — core service (the `UI` submodule)
- [ZrinkOS-UI](https://github.com/zrinkos/ZrinkOS-UI) — this repository: dashboard
- [ZrinkOS-Install](https://github.com/zrinkos/ZrinkOS-Install) — installer and release pipeline

> **ZrinkOS fork.** ZrinkOS is an independent project, not affiliated with,
> endorsed by, or sponsored by Shanghai IceWhale Technology Limited or the
> ReCasaOS project. Report problems with this fork at
> [zrinkos/ZrinkOS/issues](https://github.com/zrinkos/ZrinkOS/issues). CasaOS and
> the CasaOS logo are marks of Shanghai IceWhale Technology Limited; the name is
> used only to say what this software is a fork of.

## What this fork changes

On top of the ReCasaOS dashboard, the ZrinkOS fork adds:

- **First-boot profile picker** — after creating the first account the welcome
  flow asks for a profile: **Simple** (dashboard and app tiles), **Pro**
  (storage first, Files ahead of the App Store) or **DIY** (start from a config
  file). See `src/profile.js` and `src/views/Welcome.vue`.
- **Profile storage** — the choice is saved per account in UserService custom
  storage under the key `profile` (and cached in the browser and Vuex), cleared
  on sign-out. Saving also seeds the default `app_order` for the chosen profile.
- **ZrinkOS branding and icons** — the welcome and login screens, the brand bar
  and the contact links use the ZrinkOS mark and name
  (`src/assets/img/logo/zrinkos.svg`), title strings, translations (en/it/fr),
  `index.html`, `site.webmanifest`, favicons and PWA icons. The inherited
  ReCasaOS funding, Discord and support links were removed from those surfaces.
  `pnpm build` also copies `LICENSE` and `NOTICE` into the built bundle.
- **Tests** — `src/profile.spec.js`, `src/store/profile.spec.js` and
  `src/views/Welcome.spec.js` cover the profile logic and welcome flow.

The remaining dashboard features are inherited from ReCasaOS/CasaOS-UI; see
[the upstream changelog](https://github.com/ReCasaOS/CasaOS-UI/blob/main/CHANGELOG.md)
for what changed since alvins82's v0.4.30.

## Development

Node 24 and pnpm 9.0.6 — what CI uses and what `packageManager` declares.
`engines` allows Node 20 and 22; 26 is outside the range.

```sh
pnpm install --frozen-lockfile
pnpm exec vitest run
pnpm build                      # writes build/sysroot/...
```

`pnpm test` starts vitest in watch mode; `pnpm exec vitest run` is the one-shot
form.

Without a ZrinkOS box, run the dashboard against the in-repo stub:

```sh
pnpm dev:mock
```

With the Go component repositories cloned next to this one, including
`../ZrinkOS`, the dashboard can talk to a real local Gateway instead of the
stub:

```sh
pnpm dev:stack
```

That starts `../ZrinkOS/dev/stack.sh` (Gateway on 8081) and the Vue server on
8080. The first visit is welcome: create the account there. Compose and Storage
on that stack use a fake Engine and fixture disks, not the host Docker socket
and not the host's `lsblk`; Files follows the managed roots (CasaOS
`.dev-runtime/data`). rclone is optional; without it, Locations has no cloud
drives. The commands, layout and limits are in `../ZrinkOS/dev/README.md`.
`pnpm dev:mock` remains the path that needs no Go services. Do not run
`dev:mock` and `dev:stack` at the same time; both use port 8080.

To point the development server at a real box, copy `.env.dev` to
`.env.dev.local` (git-ignored), set `VUE_APP_DEV_IP` to its address, then:

```sh
pnpm dev
```

It serves on port 8080 and proxies `/v1` and `/v2` to that host.

## Upstream history

The dashboard is the work of IceWhale and its contributors, and their copyright
headers are kept throughout the source. alvins82's fork is in this repository's
history and their changes are still in it. ReCasaOS has maintained the
dashboard since 2026; those changes are also in this history and are offered
under the same licence; see [NOTICE](NOTICE).

## Licence and credit

IceWhale licensed CasaOS-UI under the Apache License 2.0: the upstream
repository has carried that `LICENSE` since 2026-10-12
([IceWhaleTech/CasaOS-UI@400a22c](https://github.com/IceWhaleTech/CasaOS-UI/commit/400a22c120e9f14b6e5c2276f9b79253acf95f35)),
and this repository carries the same file. See [LICENSE](LICENSE) and
[NOTICE](NOTICE) for upstream attribution, the ReCasaOS notice and the ZrinkOS
modification notice.

*Modified by ZrinkOS on 2026-12-21: replaced the upstream ReCasaOS README with
this fork README and updated local dev paths to `../ZrinkOS`. See
[NOTICE](NOTICE).*
