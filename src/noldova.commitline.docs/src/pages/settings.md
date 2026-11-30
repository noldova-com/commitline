# Settings

Open Settings with the gear in the window row, or Ctrl+, (⌘, on a Mac).
**Search settings**, at the top, searches every page.

A setting you changed says **Modified**, with **Reset** to put it back.

## General

| Setting | Choices | At first |
|---|---|---|
| **Clock** | 12-hour or 24-hour; sets both formats below | 12-hour |
| **Time format** | How times show, with a preview | `h:mm a` |
| **Date and time format** | How dates show, with a preview | `MMM d, yyyy, h:mm a` |

Every date and time in Commitline follows these formats, as soon as you change them.

## Appearance

| Setting | Choices | At first |
|---|---|---|
| **Mode** | Light, Dark or System | System |
| **Interface font** and **Code font** | Noldova or System | Noldova |
| **Interface text size** | 12 to 18 px | 13 px |
| **Message text size** | | 13 px |
| **Code text size** | | 12 px |
| **Left dock** and **Right dock** | Tabs, or Icons along the edge | Tabs |
| **Menus**, on Windows and Linux | Menu bar, Menu button or Hidden | Menu bar |
| **Preview tabs** | On or off | On |
| **Recent commands**, in Search | 0 to 20 | 5 |
| **Check spelling** | On or off; code is never checked | On |

Spelling uses US English; on a Mac, the system chooses the languages.

![Settings on its Appearance page: Theme, Mode with Light, Dark and System, and the interface and code fonts](/screenshots/settings-appearance.png)

## Notifications

| Setting | What it does | At first |
|---|---|---|
| **Do not disturb** | Holds notifications back; they still go in the bell's list. | Off |
| **Notifications from modules** | Mutes the modules you choose. | |
| **Show Commitline in the notification area** (**in the tray** on Linux, **in the menu bar** on a Mac) | Keeps Commitline's icon there. | On, off on a Mac |

## Keyboard shortcuts

Every command, with its key.
Choose a key to record a new one, **Remove** to take it off, or **Reset all shortcuts**.
See [Keyboard shortcuts](shortcuts.md).

## Accounts and hosts

Your GitHub, GitHub Enterprise and Azure DevOps accounts, and what each host can do.
See [Accounts and hosts](accounts.md).

## Git

| Setting | What it does | At first |
|---|---|---|
| **Show Gravatar pictures** | Shows an author's Gravatar picture when their host has none. Gravatar receives a hash of each shown author's email. | On |
| **Actions to keep for undo** | How many actions of each repository Undo keeps while Commitline runs, 1 to 500. | 50 |

See [Undo](undo.md) and [Privacy and network](privacy.md).

## Checkpoints

| Setting | What it does | At first |
|---|---|---|
| **Follow .gitignore files** | Leaves out of a checkpoint the files your `.gitignore` files ignore. | Off |

See [Discard and checkpoints](discard.md).

## Terminal

| Setting | What it does | At first |
|---|---|---|
| **Default shell** | The shell a new terminal starts. | System default |
| **Output kept per terminal (MB)** | 10 to 10,000. | 100 |
| **Font size** | 8 to 32 px. | 13 px |
| **Suggest earlier commands** | Shows an earlier command in grey as you type. | On |
| **Color typed commands** | Colours what you type, and an unknown command in the error colour. | Off |
| **Complete with a list** | Tab shows the completions as a list. | On |
| **Open clicked links** | Where a link you Ctrl+click opens. | In your browser |

See [Terminal and command log](terminal.md).

## About

Commitline's version and what it is, your system and processor, links to commitline.noldova.com and to Commitline's releases, and where its update stands.

**Check for updates** sets when Commitline looks for a new version: **Automatically**, **Only at start** or **Only when I ask**.
See [Install](install.md#updates).
