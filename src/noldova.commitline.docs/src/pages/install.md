# Install

Commitline runs on Windows, macOS and Linux.
Download it from [commitline.noldova.com/download](https://commitline.noldova.com/download/), which offers the right file for each system.

## What you need

- **Git 2.39 or later.**
  Commitline works through your own Git; see [Getting started](getting-started.md#1-check-your-git).
- **One of these systems:**

| System | Oldest version | Processors |
|---|---|---|
| Windows | Windows 10 on x64, Windows 11 on ARM64 | x64 and ARM64 |
| macOS | macOS 13 Ventura | Apple silicon and Intel |
| Linux | Debian 11, Ubuntu 20.04, or another distribution with glibc 2.31 or newer | x64 and ARM64 |

Windows 10 on ARM64 isn't supported.

## Windows

1. Download the `.exe` for your processor, x64 or ARM64.
2. Run it.

It installs Commitline for you alone, in `%LOCALAPPDATA%\Programs\Noldova\Commitline`, with no administrator rights, and adds it to the Start menu in a **Noldova** folder.
To remove it, use **Settings › Apps** in Windows; your data folder stays.

## macOS

Download the `.pkg` for Apple silicon or Intel, open it and follow the installer.
It puts Commitline in **Applications › Noldova**.

The `.zip` holds the app alone: unzip it and drag **Commitline** to **Applications**.
The first time it starts there, it moves itself into **Applications › Noldova**.

## Linux

- **.deb**, for Debian, Ubuntu and their relatives: install it with your package manager, such as `sudo apt install ./Commitline-0.0.1-linux-x64.deb`.
  It installs into `/opt/Noldova/Commitline`, adds the `commitline` command, and keeps Chromium's sandbox on.
- **.AppImage**, for other distributions: make it executable (`chmod +x Commitline-0.0.1-linux-x64.AppImage`) and run it.
  Where the system refuses user namespaces, as Ubuntu 24.04 does by default, the AppImage runs without Chromium's sandbox; the .deb keeps it.

## Check your download

Every file has its SHA-256 hash beside it on the download page, and in a `.sha256` file next to it.
Compute your download's hash and compare the two:

Windows, in PowerShell:

```powershell
Get-FileHash .\Commitline-0.0.1-windows-x64.exe -Algorithm SHA256
```

macOS, in Terminal:

```zsh
shasum -a 256 Commitline-0.0.1-macos-arm64.pkg
```

Linux, in a terminal:

```bash
sha256sum Commitline-0.0.1-linux-x64.deb
```

## Updates

Commitline looks for new versions by itself, checks that each one is signed, and downloads it in the background.
It installs only when you say so: choose **Restart to update** in the status bar, or in the tray menu.
Closing Commitline never installs an update.

In **Settings › About**, **Check for updates** decides when it looks:

| Choice | When Commitline looks |
|---|---|
| **Automatically** (the default) | 30 seconds after it starts, then every 10 minutes |
| **Only at start** | Once, when it starts |
| **Only when I ask** | Only when you choose **Help › Check for updates** (on a Mac, **Commitline › Check for updates**) |

Before an update installs, Commitline keeps a backup of its database, and keeps the last three.

A few cases install differently:
- **Linux .deb:** installing asks for an administrator's permission.
- **Linux AppImage** in a folder you can't write to: Commitline finds updates, but can't install them, and says why.
- **macOS, outside Applications:** Commitline says **Move Commitline to Applications to get updates**, and doesn't download them until you do.

What each check sends, including a once-a-day count, is on [Privacy and network](privacy.md).
