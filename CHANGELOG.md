# Changelog

Each release's changes, newest first; `npm run set-version` names a release over the "Unreleased" entries it ships.

## Unreleased

## 0.0.7

### Changed

- **Install folder on macOS:** Commitline started from **Applications**, as from the `.zip` dragged there, moves itself into **Applications › Noldova** and starts again from there, rather than quitting once it has moved; the copy it left moves to the Trash when the moved copy starts.
- **Icon:** Commitline's icon is Noldova's new one, a white branch on a green tile, in the app, its installers, its About box and its tray, and on the documentation site as its favicon, with the site's wordmark set in Noldova's own typeface; all of them come from `@noldova/brand` 0.0.2.
- **Cancel an undo:** a running undo shows in a banner in the Git view with **Cancel**, which stops it before it changes anything and turns off once it does.
- **Undo refusals:** an undo refused says why and what to do next, such as where to look at what moved or to turn checkpoints on, and **Edit › Undo** shows it as a notification, as the Git view's **Undo** does; an undo of a stash apply or pop is refused once a file it changed has changed since, rather than putting the stash's version back over your edit, and an action whose checkpoint is gone leaves **Recent actions**.
- **One Git action at a time:** asking for another action while one runs, from a command, a menu, the branch card or the Repository panel, shows a warning naming the action still running.
- **Versions:** Commitline runs on Noldova Desktop 0.0.32, with git 0.0.23, checkpoints 0.0.12, terminal 0.0.14 and the UI kit 0.0.57.

## 0.0.6

### Changed

- **Notifications:** an action Commitline refused or that failed, such as a push, a clone, a branch or stash action, a conflict's resolution, a pull request reply or vote, or a switch of account, shows as a notification that stays in the notification list until you dismiss it, rather than as a line in its view, and a refused push offers **Force push…** on its notification when the upstream has commits your branch doesn't, or **Fetch** when the remote itself refused it.
- **Undo commit:** it's off, with a tooltip saying why, when the last commit is already pushed or the branch has none, rather than refusing after the click.
- **Dashboard:** it lists every repository you opened or added and haven't removed, not only the last 20, by name; two repositories of the same name each show their parent folder.
- **Sort:** a column's header sorts the Dashboard or a workspace by it, and again in reverse; a workspace stays in your own order until you choose one, and each page keeps its sort.
- **Versions:** Commitline runs on git 0.0.18, checkpoints 0.0.10 and terminal 0.0.11, still on Noldova Desktop 0.0.24.

## 0.0.5

### Changed

- **Undo in large folders:** an undo of a discard, or of a stash apply or pop, reads only the files it puts back from its checkpoint, rather than the checkpoint's whole folder, so it takes far less time in a folder of many files.
- **Long files in a diff:** a diff of a file taller than the browser's largest element scrolls to its last line, a focused diff's caret blinks, and a very long file opens without pausing.
- **Toolbars:** a view's own toolbar shows on its tab's background rather than as a darker strip, and a menu item whose command isn't there is left out rather than shown disabled.
- **Versions:** Commitline runs on Noldova Desktop 0.0.24, with git 0.0.16, checkpoints 0.0.9 and the code editor 0.0.3.

## 0.0.4

### Changed

- **Undo of a discard or a stash apply:** an undo of a discard, or of a stash apply or pop, waits at most 2 minutes for its checkpoint to be read and 2 minutes for it to put files back, so it never leaves the Git view busy; while a checkpoint is still putting files back, other changes to that repository are refused until it ends.
- **Undo after other changes:** an undo of a discard checks only the files it puts back, so a branch or file changed elsewhere since no longer stops it, and the Git view says why an undo was refused, or that it failed, rather than looking done.
- **Faster in large folders:** a discard, a stash apply or pop, and their undo read only the files they change and the folders above them, rather than walking the whole folder.
- **Discard and stash apply wait:** a discard, or a stash apply or pop, waits at most 2 minutes for its checkpoint, and changes nothing when it takes longer.
- **Versions:** Commitline runs on git 0.0.15 and checkpoints 0.0.8, still on Noldova Desktop 0.0.21.

## 0.0.3

### Changed

- **About:** Settings › About says what Commitline is and links to its releases, beside its website.
- **Discard and stash apply in large repositories:** a discard, or a stash apply or pop, takes its checkpoint of only the files it changes, so large untracked files elsewhere in the folder no longer stop it; when the checkpoint can't be taken, the message says nothing was changed and what to do.
- **Clone dialog:** an account's repositories are grouped by owner with forks marked, the list can be refreshed, a filter finds repositories the first read didn't load, and the destination is one path you can edit.
- **Clone addresses:** a password or token typed into a clone's address is dropped, so it never reaches Git or the new repository's remote; when the host then asks for a sign-in, the message says the secret typed into the address wasn't used.
- **Clone with any Git:** Clone works with the Git you have installed, so it no longer asks for Git 2.45.1 or later.
- **Pictures on GitHub Enterprise:** a commit author on a GitHub Enterprise server gets their picture from that server.
- **Narrow Changes panel:** a hunk's header ends in an ellipsis before its Stage or Unstage action, with the whole header in a tooltip.
- **Versions:** Commitline runs on Noldova Desktop 0.0.21, with git 0.0.13, checkpoints 0.0.5 and terminal 0.0.9.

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
