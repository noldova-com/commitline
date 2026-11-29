# Accounts and hosts

Git works in Commitline without any sign-in.
Sign in to GitHub, GitHub Enterprise or Azure DevOps to see your pull requests, their checks and reviews, and on Azure DevOps your work items too.

Your sign-ins are in **Settings › Accounts and hosts**.

![Settings › Accounts and hosts with no account signed in: GitHub and Azure DevOps each with Sign in, GitHub Enterprise with Connect, and the table of what each host can do](/screenshots/accounts-signed-out.png)

## What each host can do

| | GitHub | Azure DevOps |
|---|---|---|
| A branch's pull request and checks | Yes | Yes |
| The repository's open pull requests | Yes | Yes |
| Review requests on the Dashboard | Yes | Yes |
| Links shown as chips with their state | Yes | Yes |
| Pull requests in Commitline: files, comments, votes, completing | No, they open in your browser | Yes |
| Policies and builds | Checks only | Yes |
| Work items, and a branch from one | No | Yes |

GitHub Enterprise does what GitHub does in this table.
Settings has its own table, **What each host can do**, at the end of the page, with a column for each host.

## Which repositories count

- **GitHub**: a remote on `github.com`, over HTTPS or SSH.
- **GitHub Enterprise**: a remote on a GitHub Enterprise server you connected an account to.
- **Azure DevOps**: a remote on `dev.azure.com`, `ssh.dev.azure.com` or `*.visualstudio.com`.

Any other remote is plain Git: fetch, pull and push work as usual, with no pull requests or checks to show.

## Sign in to GitHub

1. In **Settings › Accounts and hosts**, choose **Sign in** on GitHub, then **Sign in to GitHub**.
   Or choose **Sign in to GitHub** in the Git view's GitHub row.
2. Commitline copies a code and opens GitHub's code page in your browser.
3. Paste the code on GitHub's page and approve **Noldova**.

The code is good for a few minutes; the dialog counts down.
**Copy code** copies it again, and **Open the page again** reopens GitHub's page.

Signed in, each GitHub account has its own card, with its picture and name, and whether it can reach your repositories.

To sign out, choose **Manage the GitHub account** (**⋯**) on the account's card, then **Sign out**; it forgets that sign-in on this computer only.
To withdraw Commitline's access on GitHub itself, choose **Manage access on GitHub**.

## Connect to GitHub Enterprise

Commitline connects to a GitHub Enterprise server with a personal access token.

1. In **Settings › Accounts and hosts**, choose **Connect** on GitHub Enterprise.
2. Type the server's name in **GitHub Enterprise server**, such as `github.example.com`.
3. Choose **Create a token on the server**.
   The server's token page opens in your browser, with the `repo` scope ticked.
4. Create the token, paste it in **Personal access token**, and choose **Connect**.

Connected, the card shows your name, your login and the server.
**Manage tokens on the server** opens the server's token page, where you can revoke the token.
**Sign out** forgets the token on this computer.

To connect another account or server, choose **Add an account**, then **GitHub Enterprise**.

## Sign in to Azure DevOps

Each Azure DevOps account signs in to one organization.
There are two ways:

**With a personal access token**
1. In **Settings › Accounts and hosts**, choose **Sign in** on Azure DevOps.
2. Type your **Organization**, as in dev.azure.com/organization.
   With an Azure DevOps repository open, it's filled in for you.
3. Choose **Make a token on Azure DevOps**, and make a token in that organization with these scopes:
   - **Code (Read & write)**: pull requests, votes and comments;
   - **Work Items (Read & write)**: work items;
   - **Graph (Read)**: people's pictures, and finding reviewers;
   - **Build (Read)**: a pull request's checks.
4. Paste it in **Personal access token**, and choose **Sign in**.

**With Microsoft**
1. Type your **Organization**, then choose **Sign in with Microsoft**.
2. Finish signing in in your browser; the page in Settings updates once you're done.

Your organization's admin may need to approve Commitline before the Microsoft sign-in works.

To use another organization too, add another Azure DevOps account; see [Several accounts](#several-accounts).
**Sign out** forgets the sign-in on this computer; to revoke a token, delete it on Azure DevOps.

## Several accounts

You can sign in to several GitHub accounts, and to several Azure DevOps accounts.
Each one has its own card in **Settings › Accounts and hosts**.

1. Choose **Add an account**, then **GitHub** or **Azure DevOps**.
2. Choose **Add another GitHub account** or **Add another Azure DevOps account**.
3. Sign in as the other account, as above.

When GitHub's page approves an account that's already in the list, the dialog says so; sign in on GitHub as the other account, then try again.

### Which account a repository uses

- **GitHub**: the account whose name is in the remote's HTTPS address, before the `@`; else the one you chose for the repository; else the only one signed in; else the first that can read the repository.
- **Azure DevOps**: the one you chose for the repository, else the first signed in to the remote's organization.

With two or more accounts that can read a repository, the Git view shows **Account:** and the account under the host's row, with **Switch account**.
Commitline remembers your choice for that repository.
When the remote's address names the account, the row says **picked by the remote's address**, with no switch.

## Where your sign-ins are kept

Each sign-in is kept encrypted with your system's secure store: Keychain on a Mac, Windows' own protection on Windows, and the Secret Service or KWallet on Linux.
It's sent only to the host it's for.
See [Privacy and network](privacy.md).

## When a sign-in stops working

Commitline checks each sign-in when it starts.
When the host no longer accepts it, the card says so, and you sign in again.
When the host can't be reached, such as when you're offline, the sign-in stays.
