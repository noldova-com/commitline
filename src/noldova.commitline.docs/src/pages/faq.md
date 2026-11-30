# FAQ

### Do I need Git installed?

Yes.
Commitline uses your own Git, 2.39 or later, and tells you if yours is older.
See [Getting started](getting-started.md#1-check-your-git).

### Can I use it on my computer?

Commitline runs on Windows 10 or later on x64, or Windows 11 on ARM64; macOS 13 Ventura or later, on Apple silicon or Intel; and Linux on x64 or ARM64, on Debian 11, Ubuntu 20.04 or later, or another distribution with glibc 2.31 or newer.
See [Install](install.md).

### Does it work with GitLab, Bitbucket or my own server?

Sign-in and pull requests are for GitHub, GitHub Enterprise and Azure DevOps.
Fetch, pull and push work with any remote your own Git can reach.

### Does it work with GitHub Enterprise?

Yes, with a personal access token.
In **Settings › Accounts and hosts**, choose **Connect** on **GitHub Enterprise**, type your server's name, and paste a token with the `repo` scope.
**Create a token on the server** opens the server's page for one.
A repository on that server then shows its pull requests and checks.

### What can't Ctrl+Z undo?

Pushes and fetches, because the remote already has them, and resolving a conflict, continuing, skipping a commit or aborting, in a merge, rebase, cherry-pick or revert.
They show in **Recent actions** with Undo turned off.
Recent actions last while Commitline is open.
[Undo](undo.md) has the whole list.

### Can I clone a repository?

Yes.
On the Dashboard or a workspace, choose **Add repository › Clone a repository…**, or run **Git: Clone repository…** from Search.
See [Open a repository](open-repository.md#clone-or-start-a-repository).

### Can I keep using the command line, or another Git tool?

Yes.
Commitline runs the same Git, on the same folder, and shows what changed as you come back to it.

### Does Commitline change my Git settings?

No: it uses your name, email, credentials, hooks and signing as they are.
The one thing it writes is a new branch's upstream, the first time you push it, as `git push -u` does.

### How do I sign in to Azure DevOps?

With a personal access token, or with Microsoft's sign-in, which your organization's admin may need to approve first.
See [Accounts and hosts](accounts.md#sign-in-to-azure-devops).

### What does Commitline send?

It sends no crash reports, and nothing about your use beyond its daily update check.
Author pictures come from your repository's host, or from Gravatar, which is on by default and can be turned off in Settings.
[Privacy and network](privacy.md) lists every address.

### Where does Commitline keep its data?

In `.noldova/commitline`, in your home folder, with this computer's own settings in your system's application data folder.
Nothing goes into your repositories.
See [Privacy and network](privacy.md).
