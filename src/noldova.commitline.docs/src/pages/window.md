# The window

This page shows the parts of Commitline's window, and where to find each thing.

## The parts

| Part | Where | What's in it |
|---|---|---|
| **The window row** | Top | The menus (on Windows and Linux), a button for the left dock, **Back** and **Forward**, the **Layout** menu, **Settings**, and the search field in the middle. |
| **Left dock** | Left | **Workspaces** and **Repository**, as tabs; **Workspaces** is in front at first. |
| **The middle** | Middle | What you open: a repository's **History**, the **Dashboard**, a workspace, **Across repositories**, **Conflicts**, an **Interactive rebase**, **Settings**. With nothing open, the welcome page. |
| **Right dock** | Right | **Git** and **Commit**, as tabs, with **Git** in front at first; then the views that open beside what you're working on: **Conflict** and **Rebase preview**. |
| **Bottom dock** | Bottom | The **Command log** of each repository, and your terminals. It stays hidden until you open one. |
| **Status bar** | Bottom edge | Your branch, when you last fetched, and the last Git command; on the right, an update when one is ready, and the notifications bell. |

Commitline follows one repository at a time: the one whose History, Conflicts or rebase is in front, or else the one you opened last.
The Git view, the Repository view and the status bar all show that repository.

![The window: the Repository view on the left, History in the middle, the Commit view on the right, the Command log in the bottom dock and the status bar](/screenshots/window-parts.png)

## Views

| View | What it's for | More |
|---|---|---|
| **Repository** | **Changes** and **History**, then **Branches**, **Remotes**, **Tags**, **Stashes**, **Worktrees**, **Submodules**, and **Pull requests** on GitHub or Azure DevOps. **Fetch all** at the top fetches every remote. | [Branches and tags](branches.md) |
| **Workspaces** | The **Dashboard**, your workspaces, and the views and hosts of the one in front. | [Dashboard and workspaces](dashboard.md) |
| **Git** | Your changed files in **Conflicts**, **Staged** and **Changes**, and the box to commit them. Its title, such as **Changes · on main**, ends with **Recent actions**. | [Changes and commits](committing.md) |
| **Commit** | The commit you chose in History: its message, author, files and buttons. | [History](history.md#a-commits-details) |
| **Conflict** | The conflict you're on, its base, and what to check before you commit. | [Resolve conflicts](conflicts.md) |
| **Rebase preview** | Your branch now, and after the rebase. | [Interactive rebase](rebase.md) |
| **Command log** | The Git commands your actions ran in a repository. | [Terminal and command log](terminal.md) |

A view that has nothing to show says what would fill it, such as **Choose a commit to see its details**.

## The status bar

| Item | Shows | Choose it to |
|---|---|---|
| **Branch** | Your branch, such as `main ↑2 ↓1`: 2 commits to push, 1 to pull. **Detached at** and a commit when you're not on a branch. | Open the History. |
| **Fetched** | **Fetched 5 minutes ago**, from the last fetch. Hidden until the repository has been fetched. | |
| **Last command** | The last Git command an action ran, such as `git commit`. Its tooltip says whether it worked and how long it took. | Open the Command log. |

## Search and commands

- **Search** (Ctrl+K, ⌘K on a Mac) finds commands, settings and more from one field.
- **Show all commands** (Ctrl+Shift+P, ⌘⇧P) lists the commands.
  In Search, type `>` first to list only commands.
- Git's buttons are commands too, such as **Git: Push** (Ctrl+P, ⌘P on a Mac), **Git: Stash** and **Git: New branch**, so Search finds them; they act on the open Git view.
- ↑ and ↓ move, Enter opens, Tab moves to the next filter.

![Search with theme typed: the filters All, Commands and Settings, and Appearance: Theme as the best match](/screenshots/window-commands.png)

Most buttons show their command's key in their tooltip, and Settings › Keyboard shortcuts lists every key; see [Keyboard shortcuts](shortcuts.md).

## Tabs

- Something you open with one click shows in a **preview** tab, which the next preview replaces.
  Double-click the tab, or choose **Keep open**, to keep it.
- Tabs keep their width.
  When they don't all fit, the tab row scrolls sideways: turn the mouse wheel over it, or drag the thin bar that shows at its bottom edge.
  **Show all tabs**, at the end of the row, lists every tab.
- **Back** and **Forward** (Alt+← and Alt+→, ⌘[ and ⌘] on a Mac) step through the last 50 places you looked.

Right-click a tab for:
- **Keep open**;
- **Rename** (or F2), where the tab can be renamed;
- **Split ›** left, right, up or down;
- **Dock ›** left, right or at the bottom;
- **Move left**, **Move right**, **Move to next group** and **Move to previous group**;
- **Close**, **Close others**, **Close to the right** and **Close all**.

## Docks and layout

- Drag a tab to move it to another dock or group, or use its menu.
- Show or hide a dock with Ctrl+B (left), Ctrl+Alt+B (right) and Ctrl+J (bottom); on a Mac, ⌘B, ⌘⌥B and ⌘J.
- The **Layout** menu, in the window row, shows or hides each dock and each view.
- **Reset the layout**, in the Layout menu or **View**, puts the views back where they started.
  Your open documents stay.

The middle always keeps at least 30rem; the docks give way first.

## Menus

On Windows and Linux the menus are in the window row; on a Mac, in the menu bar.

| Menu | What's in it |
|---|---|
| **File** | **Close the tab** (Ctrl+W, ⌘W) |
| **Edit** | **Undo**, **Redo**, **Cut**, **Copy**, **Paste**, **Select all**. **Undo** takes back your last Git action when you aren't typing; see [Undo](undo.md). |
| **View** | **Search**, **Show all commands**, **Modules…**, the docks, splitting and moving between groups, **Toolbars ›**, **Reset the layout**, then the modules' **New Terminal** and **Across repositories** |
| **Help** | **Check for updates**, **Open log folder**, **Copy details** (on a Mac, **Check for updates** is in the **Commitline** menu) |
| **Commitline** (Mac) | **Check for updates**, **Settings…**, **Install command in PATH** |

On Windows and Linux, **Settings › Appearance › Menus** shows the menus as a **Menu bar** (the default), a **Menu button**, or **Hidden**.

## Notifications and the tray

- Commitline shows a notification in the window while you're using it, and as a system notification while it's in the background.
- The bell in the status bar keeps every notification until you dismiss it.
- **Do not disturb**, in **Settings › Notifications** or the tray menu, holds them back.

On Windows and Linux, Commitline keeps an icon in the notification area: its menu shows running work, **Open Commitline**, **Do not disturb**, and **Quit Commitline**.
Closing the last window then leaves Commitline running there; **Quit Commitline** ends it.
In **Settings › Notifications**, **Show Commitline in the notification area** (**the tray** on Linux, **the menu bar** on a Mac) turns the icon on or off; on a Mac it's off until you turn it on.

## Modules

Commitline is built from parts called modules: Git, GitHub, Azure DevOps, the terminal and checkpoints.
**View › Modules…** lists them, with each one's version and state, and a switch to turn one off.
Turning off GitHub or Azure DevOps hides what it adds; turning off checkpoints means a discard can't be undone.
