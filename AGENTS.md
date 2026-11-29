# Agent instructions

Noldova owns this repository and makes the final decisions.

## Documents

Read the owner before you work on its subject, and change a rule there.

| When you… | Read |
|---|---|
| explain what Commitline is, how it is built, or what the checks run | [README.md](README.md) |
| write code, tests, styles, documents or commits | the organization's standards, `https://github.com/noldova-com/.github/blob/main/standards/AGENTS.md` |
| build or change anything a person sees | the organization's UI standard, `https://github.com/noldova-com/.github/blob/main/standards/UI.md` |
| prepare or run a release | [README.md, Versions and releases](README.md#versions-and-releases) |

## Work

- Every pull request names the issue it resolves in this repository, such as `Closes #N`, and passes the checks [README.md](README.md#checks) lists.

## Commitline

- Commitline is an app on Noldova Desktop: it installs Noldova Desktop's packages, the Git, Terminal and Checkpoints modules and `@noldova/ui.components.angular` as published versions; never copy, fork or override their files, tokens or styles, and ask for a change through an issue in their repositories.
- The app has no Git logic of its own: a change to how Git works belongs in the Git modules' repository, and Commitline only arranges the modules and its own module, `commitline`.
- Its product identity under `desktop` in `package.json`, its icons and its wordmark are Noldova's decisions.
