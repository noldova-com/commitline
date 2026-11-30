# Changelog

Each release's changes, newest first; `npm run set-version` names a release over the "Unreleased" entries it ships.

## Unreleased

### Changed

- **About:** Settings › About says what Commitline is and links to its releases, beside its website.

## 0.0.2

### Added

- **Clone and initialize:** clone a repository from its address, or from the list of a GitHub or Azure DevOps account you're signed in to, and start a repository in a folder.
  Both are on **Add repository** on the Dashboard and a workspace, and in Search; a folder that isn't a repository offers **Initialize repository** too.
- **Stashes:** each stash in the Repository panel has **Apply**, **Pop** and **Drop**, and each can be undone like other actions; a stash that conflicts opens the Conflicts screen.

### Changed

- **Repositories found in a folder:** the repositories found under a folder that isn't one each open in a tab of their own, and **Open the repositories found…** shows the list again.
- **One tab per repository:** opening a repository by another spelling of its folder shows its open tab rather than a second one.
- **Versions:** Commitline runs on Noldova Desktop 0.0.20, with git 0.0.12, terminal 0.0.9 and `@noldova/ui.components.angular` 0.0.47.

## 0.0.1

### Added

- **Commitline:** a desktop Git client on Noldova Desktop, for Windows, macOS and Linux.
  It opens a Git repository and shows its history, changes and branches, lists the recent repositories, and shows them side by side on its Dashboard.
- **Everyday Git:** stage files or single lines, commit, fetch, pull and push, and make, switch and rename branches; merge, cherry-pick, revert and rebase, interactive rebase included, with conflicts resolved side by side; Ctrl+Z (⌘Z) and Recent actions undo the last actions, push excepted.
- **Hosting, terminal and checkpoints:** repositories hosted on GitHub and Azure DevOps, a terminal, and checkpoints of a folder's files, taken before a discard so it can be undone.
