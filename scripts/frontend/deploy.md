# Frontend IIS deploy

`deploy.ps1` builds the frontend of the repository it lives in (npm / pnpm / yarn) on your PC
and deploys the build output to an IIS server over the Windows admin share (`\\<server>\c$`).
The server does not need internet access, and nothing runs on GitHub.

It deploys **whatever is currently checked out**, including uncommitted changes.

The API is deployed separately, by the backend script in the backend repo
(`mjd-attend-back\scripts\deploy\backend`).

| File                 | Purpose                                                          |
| :------------------- | :--------------------------------------------------------------- |
| `deploy.ps1`         | The script. Generic; no project values inside.                   |
| `deploy.cmd`         | Launcher that bypasses the PowerShell execution policy.          |
| `deploy.config.psd1` | **Project settings.** The only file you edit.                    |

## Install it in the frontend repo

This folder lives in the backend repo only as the master copy. To use it:

1. Copy the whole folder into the frontend repo, e.g. as
   `E:\mjd\latest\mujdn-frontend\scripts\deploy\`.
2. Check the build: `scripts\deploy\deploy.cmd -BuildOnly`.
3. Deploy: `scripts\deploy\deploy.cmd`.

The paths below assume that location. Running it from the backend repo also works, but then
you have to point it at the frontend repo: `-Repo ..\..\mujdn-frontend`.

## Quick start

From the frontend repo root (`E:\mjd\latest\mujdn-frontend`):

```bat
scripts\deploy\deploy.cmd
```

If your PC isn't connected to the server share yet, the script asks for a server admin
account, for example `192.168.0.88\Administrator`.

## Common usage

```bat
:: Build and deploy
scripts\frontend\deploy.cmd

:: Build only, don't touch the server (check that everything compiles)
scripts\frontend\deploy.cmd -BuildOnly

:: Don't install dependencies (node_modules is already up to date)
scripts\frontend\deploy.cmd -SkipInstall

:: Skip the health check
scripts\frontend\deploy.cmd -SkipHealthCheck

:: One-off overrides of the config file
scripts\frontend\deploy.cmd -Server 192.168.0.90 -Port 9090
scripts\frontend\deploy.cmd -HealthUrl http://46.225.174.82:8080/

:: Use another config file (e.g. a second environment)
scripts\frontend\deploy.cmd -Config scripts\frontend\deploy.production.psd1
```

To pass credentials without the prompt (PowerShell only):

```powershell
.\scripts\deploy\deploy.ps1 -Credential (Get-Credential 192.168.0.88\Administrator)
```

## Configuration (`deploy.config.psd1`)

Relative paths are resolved from the folder that contains the config file.
**An empty value (`''` or `@()`) means "detect it from the repo".**

| Setting              | Current value                             | Description                                                                   |
| :------------------- | :---------------------------------------- | :---------------------------------------------------------------------------- |
| `Name`               | `mujdn-web`                               | Project name. The local state folder is `%LOCALAPPDATA%\iis-deploy\<Name>`. Keep it different from the backend's. |
| `Repo`               | `''`                                      | Repo to build. Empty = walk up from the script to the first folder with a `package.json`. |
| `Transport`          | `smb`                      | `smb` = the admin share (TCP 445, LAN), `ssh` = zip + scp over SSH (remote VPS). See *Deploying to a remote server over SSH*. |
| `Transport`          | `smb`                                     | `smb` = the admin share (TCP 445, LAN), `ssh` = zip + scp over SSH (remote VPS). See *Deploying to a remote server over SSH*. |
| `Server`             | `192.168.0.88`                            | IIS server host name or IP.                                                   |
| `SitePath`           | `C:\inetpub\wwwroot\mujdn`                | Site folder **as seen on the server**. Reached through `\\<Server>\<drive>$\...`. |
| `TargetSubdir`       | `wwwroot`                                 | Folder inside `SitePath` the app is copied to. `''` = site root.              |
| `Port`               | `8080`                                    | Port the IIS site listens on. Used for the health check.                      |
| `UseAppOffline`      | `$false`                                  | Static files are not locked by IIS, so the API can stay up during the copy. `$true` shows `app_offline.htm` instead. |
| `OfflineWaitSeconds` | `10`                                      | Only used when `UseAppOffline` is `$true`.                                    |
| `HealthCheck`        | `$true`                                   | Check the site after the deploy.                                              |
| `HealthPath`         | `/`                                       | Checked at `http://<Server>:<Port><HealthPath>`.                              |
| `KeepFiles`          | `@('assets\resources\environment.json')`  | Relative to the deploy target, wildcards allowed. Existing server files are never overwritten or deleted. |
| `KeepDirs`           | `@()`                                     | Relative to the deploy target. Never touched.                                 |
| `InstallCommand`     | `''`                                      | `''` = `pnpm install` / `yarn install` / `npm install`, picked from the lock file. Run in `Repo` through `cmd.exe`. |
| `BuildCommand`       | `''`                                      | `''` = `npm run build` (or the pnpm/yarn equivalent).                         |
| `InstallLockFile`    | `''`                                      | `''` = the lock file of the detected package manager. The install is skipped while it is unchanged… |
| `InstallCheckDir`    | `node_modules`                            | …and this folder exists.                                                      |
| `OutputDir`          | `''`                                      | Build output, relative to `Repo`. `''` = `--output-path` from the `build` script, else `outputPath` from `angular.json`, else `dist`; plus the `browser` subfolder when Angular 17+ creates one. |

For `mujdn-frontend`, the empty defaults resolve to `npm install`, `npm run build` and
`dist\browser` (the `build` script passes `--output-path=dist`).

The copy mirrors the build output, so anything on the server that is neither in the build nor
in `KeepFiles` / `KeepDirs` is deleted.

## Deploying to a remote server over SSH

The default transport is the Windows admin share (`\\<Server>\c$`), which needs TCP **445**
open all the way to the server. That works on a LAN, but almost never over the internet: the
VPS firewall blocks it, and most ISPs block outbound 445 as well. The symptom is

```
System error 67 has occurred.
The network name cannot be found.
```

which means "the share could not be reached" — not "wrong password" (that would be error 1326
or 5). For a remote VPS, switch the transport to SSH:

```powershell
Transport = 'ssh'
Ssh       = @{ User = 'Administrator'; Host = ''; Port = 22; KeyFile = ''; Options = @(); RemoteTemp = 'C:/Windows/Temp' }
```

| Setting          | Default            | Description                                                            |
| :--------------- | :----------------- | :---------------------------------------------------------------------- |
| `Transport`      | `smb`              | `smb` = admin share, `ssh` = zip + `scp` + a script run over SSH. Override once with `-Transport ssh`. |
| `Ssh.User`       | `Administrator`    | SSH user. Must be able to write to `SitePath` on the server.           |
| `Ssh.Host`       | `''`               | `''` = the `Server` value.                                             |
| `Ssh.Port`       | `22`               | SSH port.                                                              |
| `Ssh.KeyFile`    | `''`               | Private key. `''` = ssh defaults / agent / password prompt.            |
| `Ssh.Options`    | `@()`              | Extra `ssh`/`scp` options, e.g. `@('-o', 'StrictHostKeyChecking=accept-new')`. |
| `Ssh.RemoteTemp` | `C:/Windows/Temp`  | Scratch folder on the server for the upload. Must not contain spaces.  |
| `HealthFrom`     | `auto`             | `auto` = from the server when the transport is SSH, otherwise from this PC. `server` checks `http://localhost...` over SSH — use it when the site isn't reachable from your network. |

`SitePath`, `TargetSubdir`, `KeepFiles`, `KeepDirs` and `UseAppOffline` mean exactly the same
as with SMB; they are just applied on the server instead of over the share.

### What the SSH transport does

1. Zips the build output into `%LOCALAPPDATA%\iis-deploy\<Name>\<Name>-deploy.zip`.
2. `scp`s the zip **and** a generated one-off script to `Ssh.RemoteTemp`.
3. Runs that script once over `ssh`. On the server it unzips into a staging folder, writes
   `app_offline.htm` if configured, mirrors staging into `SitePath\TargetSubdir` with the same
   `robocopy /MIR` + keep lists, removes `app_offline.htm`, deletes the staging folder, the zip
   and itself, and (with `HealthFrom = server`) runs the health check against `localhost`.

The password is asked for at most twice — once by `scp`, once by `ssh`. Use a key or
`ssh-agent` to avoid both.

### Server setup (once, on the VPS)

In an elevated PowerShell on the server:

```powershell
# OpenSSH Server
Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0
Set-Service sshd -StartupType Automatic
Start-Service sshd

# Let only your office/home IP in (safer than opening 22 to the world)
New-NetFirewallRule -Name sshd -DisplayName 'OpenSSH Server (sshd)' -Enabled True `
    -Direction Inbound -Protocol TCP -Action Allow -LocalPort 22 -RemoteAddress <your-public-ip>
```

Then check from your PC: `Test-NetConnection <server> -Port 22`, and `ssh Administrator@<server>`
once by hand to accept the host key.

Key-based login for an **administrator** account is a special case on Windows — the key goes
into a shared file, not the user's `.ssh` folder:

```powershell
# on the server, with your public key contents
Add-Content C:\ProgramData\ssh\administrators_authorized_keys '<contents of id_ed25519.pub>'
icacls C:\ProgramData\ssh\administrators_authorized_keys /inheritance:r /grant 'Administrators:F' /grant 'SYSTEM:F'
```

Your PC needs the OpenSSH **client** (`ssh`/`scp`), which Windows 10/11 and Server 2019+ ship
by default: `Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0` if missing.

Nothing else has to be open: IIS keeps serving on its own port, and the deploy no longer needs
SMB at all.

## What the script does

1. **Shows the source.** Prints the repo, its branch and last commit, and warns about
   uncommitted changes.
2. **Builds.** Runs the install command — only if the lock file changed or `InstallCheckDir` is
   missing, and never with `-SkipInstall` — then the build command, then locates the output.
3. *(`-BuildOnly` stops here.)*
4. **Connects** to `\\<Server>\<drive>$`, asking for credentials if needed.
5. *(Writes `app_offline.htm` when `UseAppOffline` is `$true`.)*
6. **Copies the files** to `SitePath\TargetSubdir` with `robocopy /MIR`, which also deletes
   server files that are no longer in the build, except the keep lists.
7. **Runs the health check.** Calls `http://<Server>:<Port><HealthPath>` up to 10 times and
   fails if it never returns HTTP 200.

## Prerequisites

**On your PC:** Windows PowerShell 5.1+, git, Node.js and the package manager the repo uses.

**On the server:**

- The IIS site, pointing at `SitePath`
- File sharing enabled, with port 445 reachable from your PC
- An administrator account (the `c$` admin share only accepts admins)
- For a first-time setup, put the server-specific config files (the `KeepFiles`) in place on
  the server. Deploys never overwrite them.

## Files that are preserved

| Location on server                                | Why                                      |
| :------------------------------------------------ | :--------------------------------------- |
| `mujdn\wwwroot\assets\resources\environment.json` | Server-specific API URLs edited by hand. |

> **Adding new config keys:** because that file is kept, a key that you add to
> `environment.json` in the repo **is not deployed**. Add it on the server by hand too.

## Side effects on your PC

- **Installs:** the install command runs on the first deploy and whenever the lock file changes.
  - To skip it, for example when you already ran it yourself, pass `-SkipInstall`. The script
    stops with an error if `node_modules` doesn't exist.
  - To force it, delete `%LOCALAPPDATA%\iis-deploy\<Name>\install.hash`.
- **Builds:** the build command overwrites the repo's output folder, e.g. `dist`.

## Troubleshooting

| Symptom                                            | Fix                                                                                                                                                       |
| :------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `System error 67` / `The network name cannot be found` | TCP 445 is not reachable (typical for a VPS over the internet). Use `Transport = 'ssh'` — see *Deploying to a remote server over SSH*. |
| `Permission denied (publickey,password)`           | Wrong SSH user/key. For an admin account the key belongs in `C:\ProgramData\ssh\administrators_authorized_keys` with the ACLs shown above.                 |
| `scp ... Permission denied` / `No such file`        | `Ssh.RemoteTemp` doesn't exist or isn't writable by `Ssh.User`. Pick a folder that is, without spaces.                                                        |
| `Site folder not found on the server`               | `SitePath` is the path **on the server**, and it must already exist.                                                                                          |
| `'Name' and Ssh.RemoteTemp must not contain spaces` | The remote command line isn't quoted. Rename, or point `RemoteTemp` at e.g. `C:/Windows/Temp`.                                                                |
| `Could not find a package.json above ...`          | The script is not inside the frontend repo. Copy it there, or pass `-Repo ..\..\mujdn-frontend`.                                                          |
| `Build output not found in ...`                    | The build failed, or the output isn't where the script looked. Run the build by hand and set `OutputDir` to where it landed.                              |
| `-SkipInstall was given but 'node_modules' ...`    | Run once without `-SkipInstall`.                                                                                                                         |
| `Could not connect to \\<Server>\c$`               | Check the password and that the account is a server admin. For a local (non-domain) account, set `LocalAccountTokenFilterPolicy=1` on the server, or use the built-in Administrator. Test with `net use \\192.168.0.88\c$ /user:192.168.0.88\Administrator`. |
| Connection times out                               | Port 445 is blocked. Test with `Test-NetConnection 192.168.0.88 -Port 445`, and enable *File and Printer Sharing* in the server firewall.                |
| `robocopy ... failed with exit code 8` or higher   | Files are locked. Set `UseAppOffline = $true` (with `-OfflineWaitSeconds 30`), or recycle the app pool on the server.                                     |
| `Health check failed`                              | Check `Port` and `HealthPath`. Open the URL in a browser, then check the site logs and Event Viewer on the server.                                       |
| The app is gone after a backend deploy             | `'wwwroot'` is missing from the backend config's `KeepDirs`. Add it there, then redeploy the frontend.                                                    |
| `running scripts is disabled on this system`       | Use `deploy.cmd` instead of calling the `.ps1` directly.                                                                                                 |
| Wrong branch deployed                              | The script deploys what is checked out. Run `git switch <branch>` first.                                                                                 |
