# Commitline app

**Scope:** The app that runs Commitline's module on Noldova Desktop, `app/`, started in development.

## What it is

`app/` is a project of its own: its `package.json` declares the app under `desktop`, as Noldova Desktop's [BUILD.md](https://github.com/noldova-com/desktop/blob/main/documents/BUILD.md#an-apps-inputs) says, and lists the modules `desktop.modules` names, this repository's `@noldova/commitline` among them, as modules from packages, as Noldova Desktop's [MODULES.md](https://github.com/noldova-com/desktop/blob/main/documents/MODULES.md#modules-from-packages) says.
It installs Noldova Desktop's packages, the other modules and `@noldova/desktop.build` at exact versions from the registry, and Commitline's packages from the checkout's build at the version it pins, and `@noldova/desktop.build` builds and starts it from those.
`src/noldova.commitline.window.app/` is the window app, the npm workspace `package.json` names: its entry, `src/main.ts`, starts the window with what the build generates in `_build/generated/`.
It also gives the window the kit's code highlighting worker, from `src/code-highlighting.worker.ts`, which the window app's `tsconfig.app.json` lists beside the entry so the build bundles it.
`tsconfig-base.json` holds the strict TypeScript options the window app's `tsconfig.json` extends; `@noldova/desktop.build` also hashes it, with `package.json` and `package-lock.json`, which `npm run lock:app` writes, into its build inputs, and fails when one is missing.
The app's icon comes from `@noldova/brand`, which it pins exactly: `npm run install:app` writes the folder `desktop.product.icons` names, `_build/brand-icons`, with the package's `icons/commitline.ico`, `commitline-512.png` and `commitline-dock-512.png` under the names Noldova Desktop reads, `icon-dark.ico`, `icon-dark-512.png` and `icon-dock-512.png`, and the tray icons from `assets/tray`, which the package doesn't ship yet; `assets/dictionaries` holds the spelling dictionaries Electron's spell checker reads: the en-US Hunspell dictionary from SCOWL, under the terms in `en-US-SCOWL.txt` and `HUNSPELL-DICTIONARIES-COPYING.txt` beside it, as the root [README](../README.md#license) says.

## Starting it in development

The app takes Commitline's packages from the checkout's build, never from a release, so it starts from the repository's root, after the build, as the root [README](../README.md#starting-the-app) says:

```bash
npm start
```

That installs the app with `npm run install:app`, which also runs `npm run install:window` here, and builds it with `npm run build` here.
`npm run install:window` installs the window app's workspace, `src/noldova.commitline.window.app/`, and `npm run build` installs the module's packages into it, checks the modules' declarations, writes `_build/product.json` and the generated window sources, and builds the window into `_build/window`.
`npm start` then runs the app from that build on a copy of Electron's program that carries Commitline's name, version and icon, in `_build/development-app`.
On a Linux system that restricts unprivileged user namespaces, it prints the commands Chromium's sandbox needs instead of starting, as Noldova Desktop's [README](https://github.com/noldova-com/desktop#starting-an-app-in-development) says.
