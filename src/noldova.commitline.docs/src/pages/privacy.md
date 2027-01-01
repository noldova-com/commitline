# Privacy and network

Commitline keeps your work on your computer.
This page lists what it keeps, everything it connects to, and why.

## Crash reports and usage

Commitline sends no crash reports, and nothing about how you use it beyond its update checks.
To find updates, it reads its update feed at updates.commitline.noldova.com.
Each check sends the app's name, version, system and processor type.
A check can also send the word "daily", which helps us estimate how many copies are in use each day.
It sends no cookie and no identifier.
New versions download from GitHub's release file host, which sees your IP address under GitHub's own privacy policy.
In Settings, **Check for updates** decides when Commitline checks: **Automatically**, the default, **Only at start**, or **Only when I ask**.

## What it connects to

- **Your repositories' own remotes**, when you fetch, pull or push.
  Your own Git does this, with your own credentials.
- **www.gravatar.com**, to show an author's picture that the repository's host doesn't have.
  It's on by default; turn it off in Settings › Git › Show Gravatar pictures.
  Gravatar receives a SHA-256 hash of the author's email address, never the address itself, and sees your IP address under its own privacy policy.
- **github.com, api.github.com and avatars.githubusercontent.com**, only when you sign in to GitHub or are signed in, for pull requests, checks, review requests and people's pictures.
- **Your GitHub Enterprise server**, only when you connect an account to it, for your account, pull requests, checks and review requests.
- **dev.azure.com**, only when you're signed in to Azure DevOps, for pull requests, work items and your account.
- **vssps.dev.azure.com**, only when you're signed in to Azure DevOps, for people search and pictures.
- **login.microsoftonline.com**, only when you sign in with Microsoft, for Microsoft's sign-in.
  During Microsoft sign-in, Commitline listens on 127.0.0.1, on your computer only, for the sign-in to come back.
- **updates.commitline.noldova.com, release-assets.githubusercontent.com and objects.githubusercontent.com**, when Commitline checks for or downloads an update.

It connects to nothing else.

## Your sign-ins

Your sign-ins are encrypted with your system's keyring (the Keychain on macOS, DPAPI on Windows, the Secret Service or KWallet on Linux) and kept, encrypted, in Commitline's database; they can't be read on another computer and never appear in a log.
Without a keyring, as on some Linux desktops, Commitline can't keep a sign-in.
Signing out removes the token from this computer.
It doesn't revoke it at GitHub or Microsoft; GitHub's sign-in links to the GitHub page where you can revoke it.
For GitHub Enterprise, **Manage tokens on the server** opens the server's token page, where you can revoke it.
Microsoft sign-in may need your organisation's admin to approve Commitline.
A personal access token works without that.
To choose a GitHub account, Commitline reads the user name in a remote's address; it keeps it only in memory while it runs, and never writes it to a log.

## On your computer

Commitline keeps:
- its settings, your encrypted sign-ins with the list of your accounts and which account you chose for each repository, the window's layout and size, recent commands and the permission answers you asked it to remember, in one database;
- your 20 most recent repositories, your workspaces and a rebase plan you're working on;
- logs of this run and the last, limited in size, with secrets removed;
- update and tray settings.

These are in ~/.noldova/commitline and in Noldova/Commitline (noldova/commitline on Linux) in your system's app data folder.

**Checkpoints.**
Before each Discard, and each stash Apply or Pop, Commitline copies the files it changes into a checkpoint, so that Undo can bring them back.
Checkpoints stay in the data folder and are never added to your repository.
Commitline doesn't delete them, and it can't delete them for you.
The only way is to delete the folder ~/.noldova/commitline by hand, which also removes Commitline's settings and sign-ins.
