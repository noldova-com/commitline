# Changelog

What each version of Commitline brings, newest first.
To get the newest, see [Download Commitline](https://commitline.noldova.com/download/); to update, see [Updates](install.md#updates).

Each version's files and their SHA-256 hashes are on [Commitline's releases on GitHub](https://github.com/noldova-com/downloads/releases); to check one, see [Check your download](install.md#check-your-download).

## 0.0.7

*December 3, 2026*

A new icon, and an undo you can stop.

- **A new icon.**
  Commitline's icon is Noldova's new one, a white branch on a green tile, in the app, its installers, its About box and its tray, and on this site.
- **Applications › Noldova on macOS.**
  Started from **Applications**, as from the `.zip`, Commitline moves itself into **Applications › Noldova** and starts again from there, and the copy it left moves to the Trash; see [macOS](install.md#macos).
- **Cancel an undo.**
  A running undo shows in the Git view with **Cancel**, which stops it before it changes anything; see [Cancel an undo](undo.md#cancel-an-undo).
- **Clearer undo refusals.**
  An undo refused says why and what to do next, and **Edit › Undo** shows it as a notification.
  An undo of a stash's **Apply** or **Pop** is refused once a file it changed has changed since, so it never puts the stash's version back over your edit.
- **One Git action at a time.**
  Asking for another action while one runs shows a warning naming the action still running.

## 0.0.6

*December 1, 2026*

See what went wrong where you look for it, and sort your repositories.

- **Notifications.**
  An action Commitline refused or that failed, such as a push, a clone or a vote, shows as a notification that stays in the notification list until you dismiss it.
  A refused push offers **Force push…** on it when the upstream has commits your branch doesn't, or **Fetch** when the remote itself refused it; see [Force push](sync.md#force-push).
- **Every repository on the Dashboard.**
  The Dashboard lists every repository you opened or added and haven't removed, not only the last 20, and two of the same name each show their parent folder.
- **Sort by any column.**
  Choose a column's header to sort the Dashboard or a workspace by it; see [Sort the list](dashboard.md#sort-the-list).
- **Undo commit.**
  It's off, and its tooltip says why, when the last commit is already pushed.

## 0.0.5

*December 1, 2026*

Undo a discard faster in large folders.

- **Faster undo in large folders.**
  Undoing a discard, or a stash's **Apply** or **Pop**, reads only the files it puts back from its checkpoint, so it takes far less time in a folder of many files.
  See [Take a discard back](discard.md#take-a-discard-back).
- **Long files in a diff.**
  A diff of a very long file opens without pausing and scrolls to its last line, and its caret blinks while it has the focus.
- **Tidier toolbars.**
  A view's own toolbar shows on its tab's background, and a menu item that can't run is left out rather than shown disabled.

## 0.0.4

*November 30, 2026*

Undo a discard or a stash apply without waiting for good.

- **Undo that never hangs.**
  Undoing a discard, or a stash's **Apply** or **Pop**, waits at most 2 minutes for its checkpoint to be read and 2 minutes for it to put the files back, and the Git view is free again after that.
  While a checkpoint is still putting files back, Commitline refuses other changes to that repository until it's done.
  A discard, **Apply** and **Pop** also wait at most 2 minutes to take their checkpoint, and change nothing when it takes longer.
  See [Take a discard back](discard.md#take-a-discard-back).
- **Undo after other changes.**
  Undoing a discard checks only the files it puts back, so a branch or a file you changed elsewhere since no longer stops it, and Commitline says why when an undo is refused, or that it failed, rather than looking done.
- **Faster in large folders.**
  A discard, a stash's **Apply** and **Pop**, and their undo read only the files they change and the folders above them, rather than the whole folder.

## 0.0.3

*November 30, 2026*

Discard and apply stashes in large repositories again.

- **Discard in large repositories.**
  A discard, and a stash's **Apply** and **Pop**, now copy only the files they change into their checkpoint, so large files elsewhere in the repository no longer stop them.
  When a checkpoint can't be taken, Commitline says nothing was changed and what to do.
  See [Discard and checkpoints](discard.md#checkpoints).
- **Clone from your accounts.**
  In **Clone a repository…**, an account's repositories are grouped by owner with forks marked, and you can refresh the list or search for one it didn't load.
  A password or token typed into a clone's address is never passed to Git or kept in the new repository.
  When the host then asks you to sign in, Commitline says the secret in the address wasn't used.
  Clone works with the Git you have installed, and no longer asks for Git 2.45.1 or later.
- **Pictures on GitHub Enterprise.**
  Commit authors on a GitHub Enterprise server get their picture from that server.
  See [Pictures](github.md#pictures).

## 0.0.2

*November 30, 2026*

Clone and start repositories from Commitline, and apply, pop and drop your stashes.

- **Clone a repository.**
  Choose **Add repository** › **Clone a repository…** on the Dashboard or a workspace, or search for it.
  Type an address, or pick a repository from a GitHub or Azure DevOps account you're signed in to, choose where it goes, and Commitline clones it and opens it.
  See [Clone or start a repository](open-repository.md#clone-or-start-a-repository).
- **Start a repository.**
  **Initialize a repository…** starts one in a folder you choose, and a folder that isn't a repository offers **Initialize repository** right where it says so.
- **Apply, pop and drop stashes.**
  Each stash in the Repository panel has **Apply**, **Pop** and **Drop**, and Ctrl+Z (⌘Z on a Mac) takes each one back.
  A stash that conflicts opens the Conflicts screen.
  See [Apply, pop or drop a stash](stashes.md#apply-pop-or-drop-a-stash).
- **One tab per repository.**
  The repositories found under a folder each open in a tab of their own, and opening a repository you already have open shows its tab.

## 0.0.1

*November 29, 2026*

The first public release of Commitline: a Git client for any repository, with GitHub and Azure DevOps built in.

- **Commit, sync and branches.**
  Stage whole files or single lines, commit, fetch, pull and push.
  Make, switch and rename branches, and see every commit's changes in History.
- **Merge and rebase.**
  Merge, cherry-pick, revert and rebase, interactively too.
  Before a merge, Commitline says whether it will conflict, and when one stops on conflicts, you resolve each file with your side, theirs and the result side by side.
- **Take it back with Ctrl+Z.**
  Press Ctrl+Z (⌘Z on a Mac) to undo your last commit, merge, rebase, stash or discard, or choose an older action in Recent actions.
  A push can't be taken back.
- **Your repositories side by side.**
  Commitline keeps a list of your recent repositories, and its Dashboard shows them side by side: each one's branch, sync state and changes.
- **GitHub and Azure DevOps.**
  Signed in, see each branch's pull request and its checks, and the reviews waiting for you.
  With Azure DevOps, review and vote on pull requests in Commitline, and see your work items.
- **A terminal.**
  Open a terminal on your repository from History's toolbar.
- **Windows, macOS and Linux.**
  Builds for Windows and Linux on x64 and ARM64, and for Macs with Apple silicon or Intel.
