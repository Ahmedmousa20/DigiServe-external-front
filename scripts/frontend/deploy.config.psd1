# Settings for deploy.ps1 (the mujdn-frontend Angular app).
# Copy deploy.ps1, deploy-frontend.cmd and this file into the frontend repo,
# e.g. into mujdn-frontend\scripts\.
# Relative paths are resolved from the folder that contains this file.
# An empty value ('' or @()) means "work it out from the repo".
@{
    # Used for the local build folder: %LOCALAPPDATA%\iis-deploy\<Name>
    Name               = 'eserv_external'

    # Repo to build. '' = the repo this script lives in.
    Repo               = ''

    # ---------------------------------------------------------------- server
    Server             = '46.225.174.82'
    # Site folder as seen on the server; deployed through \\<Server>\<drive>$\...
    SitePath           = 'C:\inetpub\wwwroot\Scega\scega_eservice\eserv_external'
    # The Angular app lives under the API site's wwwroot ('' = site root)
    TargetSubdir       = ''
    # Static files are not locked by IIS, so the API can stay up while the app is copied.
    # Set to $true to show app_offline.htm during the copy instead.
    UseAppOffline      = $false
    OfflineWaitSeconds = 10
    # Port the IIS site listens on
    Port               = 8002

    # ---------------------------------------------------------------- transport
    # How the files reach the server:
    #   'smb' - \\<Server>\<drive>$ admin share. Needs TCP 445 open to the server
    #           (fine on a LAN, usually blocked over the internet).
    #   'ssh' - zip + scp + a short script run over SSH. Needs OpenSSH Server on the
    #           VPS and its port open. See deploy.md.
    Transport          = 'ssh'
    Ssh                = @{
        User       = 'Administrator'
        # '' = the Server value above
        Host       = ''
        Port       = 22
        # Private key for key-based login ('' = ssh defaults / agent / password prompt)
        KeyFile    = ''
        # Extra ssh/scp options, e.g. @('-o', 'StrictHostKeyChecking=accept-new')
        Options    = @()
        # Scratch folder on the server for the upload. No spaces.
        RemoteTemp = 'C:/Windows/Temp'
    }

    # ---------------------------------------------------------------- health check
    # After deploying, GET http://<Server>:<Port><HealthPath> until it returns 200
    HealthCheck        = $true
    HealthPath         = '/'
    # Where the health check runs: 'auto' (server for ssh, local for smb), 'local' or 'server'.
    # 'server' checks http://localhost... over SSH, for a site that is not reachable from here.
    HealthFrom         = 'auto'

    # ---------------------------------------------------------------- what to preserve
    # Relative to the deploy target (SitePath\TargetSubdir). The copy mirrors the build
    # output, so anything on the server that is not listed here and not in the build is
    # deleted. Existing files matching KeepFiles are never overwritten or deleted.
    KeepFiles          = @('resources\environment.json', 'web.config')
    KeepDirs           = @()

    # ---------------------------------------------------------------- build
    # '' = npm / pnpm / yarn, picked from the lock file in the repo
    InstallCommand     = ''
    BuildCommand       = ''
    # Install is skipped while this file is unchanged and InstallCheckDir exists
    InstallLockFile    = ''
    InstallCheckDir    = 'node_modules'
    # Build output, relative to Repo. '' = read from the build script / angular.json.
    OutputDir          = ''
}
