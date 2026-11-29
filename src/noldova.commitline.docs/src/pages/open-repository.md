# Open a repository

Commitline works on the repositories you open or add, and nothing else: it looks only inside the folder you choose.
This page shows the ways in, and what Commitline says when a folder isn't ready.

## Open one

- **From the welcome page:** choose **Open repository…**, or press Ctrl+O (⌘O on a Mac), and pick the folder.
- **From the Dashboard or a workspace:** choose **Add repository…** in its toolbar and pick the folder; then choose the repository's name to open it.
  See [Dashboard and workspaces](dashboard.md).
- **From Recent:** the welcome page lists the repositories you opened last; choose one to open it again.

A repository opens as its **History**, in a tab named after its folder.
The Git view, the Repository view and the status bar then follow it; see [The window](window.md#the-parts).

When Commitline starts again, the tabs you had open come back.

## Open a folder of repositories

If the folder you pick isn't a repository but holds repositories in its subfolders, Commitline lists them, all ticked, each with the folder it sits in.
Untick the ones you don't want and choose **Open**: each ticked repository opens in a tab of its own, and joins Recent.

Commitline looks only inside the folder you chose: four folders down at most, past folders such as `node_modules` and `.git`, and it stops after 1,000 repositories or 10,000 folders.
If it stopped at a limit, the list says so; pick a folder further down for the rest.

If you choose **Cancel**, the folder's tab says it isn't a Git repository and offers **Open the repositories found…**, which lists them again.
A folder with no repository inside says it isn't a Git repository, as below.

## Recent repositories

Commitline remembers the 20 repositories you opened last, on this computer.
They're the list under **Recent** on the welcome page, and the rows of the [Dashboard](dashboard.md).
**Remove** on the Dashboard takes a repository off the list; its folder stays as it is.

![The welcome page with Open repository… and Recent: the Dashboard, then three repositories, each with its folder](/screenshots/open-repository-recent.png)

## Clone or start a repository

Commitline has no Clone or Init yet.
Use Git in a terminal, then open the folder:

1. Choose **View › New Terminal**.
2. Run `git clone` with your repository's address, or `git init` in a folder of your own.
3. Open the folder with **Open repository…**.

The terminal is on [Terminal and command log](terminal.md).

## When a folder isn't ready

| Commitline says | What it means | What to do |
|---|---|---|
| ***folder* isn't inside a git repository with a working tree.** | The folder isn't inside a Git repository. | Run `git init` in it, or open another folder. Commitline looks again each time you come back to its window. |
| **Git isn't installed** | Commitline can't find Git. | Install Git 2.39 or later: **Get Git** opens its download page. Then choose **Check again**. |
| **Git 2.34.1 is too old** | Your Git is older than 2.39. | Update Git, then choose **Check again**. |
| **Can't read this folder** | Your account doesn't have permission to open it. | Open it as a user who can, or change its permissions. |
| **Git couldn't read this folder** | Git failed, and Commitline shows Git's own message. | Check the message; see [Troubleshooting](troubleshooting.md). |

![A folder that isn't a repository: the Repository view and History both say the folder plant-notes isn't inside a git repository with a working tree](/screenshots/not-a-repository.png)

If Commitline can't watch a folder for changes, the Git view says **Changes made outside the Git view aren't followed** with the reason, and offers **Check again**.

A few features need a Git newer than 2.39, and quietly do less without it:
- Git 2.40 to predict whether a cherry-pick or revert conflicts;
- Git 2.41 for how far each remote branch is ahead or behind;
- Git 2.45 to check each step of an interactive rebase; older Git says **Not checked on this git**.
