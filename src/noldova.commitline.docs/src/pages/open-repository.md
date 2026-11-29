# Open a repository

Commitline works on the repositories you open or add, and nothing else.
It looks for repositories only in the folders under one you pick, and only when that folder isn't a repository itself.
This page shows the ways in, and what Commitline says when a folder isn't ready.

## Open one

- **From the welcome page:** choose **Open repository…**, or press Ctrl+O (⌘O on a Mac), and pick the folder.
- **From the Dashboard or a workspace:** choose **Add repository…** in its toolbar and pick the folder; then choose the repository's name to open it.
  A folder that holds several repositories adds them all at once; see [A folder of repositories](#a-folder-of-repositories).
  See [Dashboard and workspaces](dashboard.md).
- **From Recent:** the welcome page lists the repositories you opened last; choose one to open it again.

A repository opens as its **History**, in a tab named after its folder.
The Git view, the Repository view and the status bar then follow it; see [The window](window.md#the-parts).

When Commitline starts again, the tabs you had open come back.

## A folder of repositories

When the folder you pick isn't inside a repository, Commitline looks for repositories in the folders under it, four levels down.
It skips folders such as `node_modules`, `dist` and `target`.
It then lists what it found, such as **Three repositories in projects**, all ticked.
Untick the ones you don't want, or use **All**, and choose **Open**.

- From **Open repository…**, the ticked repositories go onto the Dashboard, and the Dashboard opens.
- From **Add repository…**, they go onto the page you added from: the Dashboard or the workspace.

The list stops at 1,000 repositories, and the search at 10,000 folders; Commitline says so, and you can pick a folder further down.
When it finds none, it says so: **No repository in projects or the folders under it.**

## Recent repositories

Commitline remembers the 20 repositories you opened last, on this computer.
They're the list under **Recent** on the welcome page, and the rows of the [Dashboard](dashboard.md).
A folder that isn't a repository doesn't join the list.
**Remove** on the Dashboard takes a repository off the list; its folder stays as it is.
A listed folder that is no longer a repository shows **Not a Git repository** on its row, with **Remove** beside it.

![The welcome page with Open repository… and Recent: the Dashboard, then three repositories, each with its folder](/screenshots/open-repository-recent.png)

## Clone or start a repository

Commitline has no Clone or Init.
Use Git in a terminal, then open the folder:

1. Choose **View › New Terminal**.
2. Run `git clone` with your repository's address, or `git init` in a folder of your own.
3. Open the folder with **Open repository…**.

The terminal is on [Terminal and command log](terminal.md).

## When a folder isn't ready

| Commitline says | What it means | What to do |
|---|---|---|
| **Not a Git repository**, looking for repositories under it | The folder isn't inside a Git repository, and Commitline is looking in the folders under it. | Wait for it to finish. |
| **Not a Git repository**, with the repositories under it to choose from | The folder isn't inside a Git repository, but folders under it are. | Choose the ones to put on the [Dashboard](dashboard.md). |
| **Not a Git repository**, and no folder under it holds one | The folder isn't inside a Git repository, and neither is any folder under it. | Run `git init` in it, or open a folder inside a repository. The Git view looks again each time you come back to Commitline's window. |
| **Not a Git repository**, and none of the first 10,000 folders under it holds one | Commitline stopped looking after 10,000 folders. | Open a folder further down, or one inside a repository. |
| **Not a Git repository**, and Git can't read the folders under it | Git doesn't have permission to look in the folders under it. | Open a folder inside a repository. |
| **Git isn't installed** | Commitline can't find Git. | Install Git 2.39 or later: **Get Git** opens its download page. Then choose **Check again**. |
| **Git 2.34.1 is too old** | Your Git is older than 2.39. | Update Git, then choose **Check again**. |
| **Can't read this folder** | Your account doesn't have permission to open it. | Open it as a user who can, or change its permissions. |
| **Git couldn't read this folder** | Git failed, and Commitline shows Git's own message. | Check the message; see [Troubleshooting](troubleshooting.md). |

![A folder that isn't a repository: the Git view and History both say Not a Git repository, and that no folder under plant-notes holds one](/screenshots/not-a-repository.png)

If Commitline can't watch a folder for changes, the Git view says **Changes made outside the Git view aren't followed** with the reason, and offers **Check again**.

A few features need a Git newer than 2.39, and quietly do less without it:
- Git 2.40 to predict whether a cherry-pick or revert conflicts;
- Git 2.41 for how far each remote branch is ahead or behind;
- Git 2.45 to check each step of an interactive rebase; older Git says **Not checked on this git**.
