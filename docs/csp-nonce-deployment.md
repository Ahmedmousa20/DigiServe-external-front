# Content Security Policy (CSP) and the style nonce

How the external e-services site runs without `'unsafe-inline'` in its Content Security Policy, what the frontend and the IIS server each have to do, and how to deploy and verify it.

## Status (2026-11-24)

| Part | State |
|---|---|
| `'unsafe-inline'` removed from `script-src` | Done on `external.dev3pillars.org` |
| Frontend nonce support (3 files, see below) | Built and deployed; **not yet committed or merged to `dev`** |
| `'unsafe-inline'` removed from `style-src-elem` | **Not done.** Blocked on the IIS handler below |
| IIS nonce handler `spa-index.ashx` | **Not working yet.** Returned 404 when `web.config` was switched to it |

Only the login page has been tested under the strict policy (locally, with a Node test server standing in for IIS). The handler has never run successfully on the IIS server.

## Why removing `'unsafe-inline'` broke the styling

The security finding was `'unsafe-inline'` in the CSP header set in the IIS `web.config`.

- **Scripts.** `script-src` also contains a hash, and browsers ignore `'unsafe-inline'` whenever a hash or nonce is present. Removing it there changed nothing and was safe.
- **Styles.** Angular components, PrimeNG (Aura theme) and Angular Material all add `<style>` elements to the page while the app runs. With `'unsafe-inline'` removed from `style-src-elem`, the browser blocks every one of them, and the page loses most of its styling.
- **Why not hashes.** There are hundreds of these style blocks and PrimeNG generates some at runtime, so listing a hash for each is not practical.

The standard fix is a **nonce**: a random value generated for every page response. The server puts it in the CSP header (`style-src-elem 'self' 'nonce-XYZ'`) and in the page. The browser then accepts only `<style>` elements that carry that value.

A nonce must be random per response. A fixed value written into `web.config` passes a scanner but gives no protection.

## Frontend side

Three changes make the app nonce-aware:

| File | Change |
|---|---|
| `src/index.html` | `<app-root ngCspNonce="__CSP_NONCE__">`. Angular and Angular Material read the nonce from this attribute. `__CSP_NONCE__` is a placeholder the server replaces. |
| `src/core/app-configs/app.config.ts` | Reads the same attribute and passes it to PrimeNG: `providePrimeNG({ csp: { nonce } })`. If the placeholder was not replaced (local `ng serve`, old server config), it passes no nonce. |
| `angular.json` | `optimization.styles.inlineCritical: false` for production, so the built `index.html` has no inline `<style>` and no inline `onload` handler. |

The build is backward compatible: with the placeholder left unreplaced it still works under a policy that has `style-src-elem 'self' 'unsafe-inline'`.

### Build rule

Build with plain `npm run build`. Before deploying, open `dist/eservice-external-frontend/browser/index.html` and check:

- it is small (about 1.6 KB) and has a plain `<link rel="stylesheet" href="styles-XXXXXXXX.css">`;
- it does **not** contain `ngcspmedia`, `media="print"` or a `<style>` tag.

If it does, critical-CSS inlining was on for that build (for example through an `--optimization` flag). That build loads the global stylesheet through an inline script the CSP blocks, and the site loses its global styles.

## Server side (IIS)

IIS serves `index.html` as a static file and cannot generate a random value per request. A small ASP.NET handler does it instead.

Requirements, both confirmed on the current server:

- IIS feature **ASP.NET 4.8** installed (Web Server → Application Development).
- The site's application pool on **.NET CLR v4.0**, Integrated pipeline (pool `scega-external`).

### 1. `spa-index.ashx`, in the site root next to `index.html`

```csharp
<%@ WebHandler Language="C#" Class="SpaIndex" %>
using System;
using System.IO;
using System.Security.Cryptography;
using System.Web;

public class SpaIndex : IHttpHandler
{
    private const string Policy =
        "default-src 'self'; media-src 'self' blob:; " +
        "script-src 'self' 'sha256-QujeFkuoWEwiCDyO08ws/cm6jB1RNEyUQCmcDLKPnxY=' https://www.googletagmanager.com https://platform.twitter.com https://platform.linkedin.com; " +
        "style-src 'self' https://fonts.googleapis.com; style-src-elem 'self' 'nonce-{NONCE}'; style-src-attr 'self' 'unsafe-hashes'; " +
        "font-src 'self' https://fonts.gstatic.com; " +
        "img-src 'self' data: blob: https://www.googletagmanager.com https://www.google-analytics.com; " +
        "connect-src 'self' https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com wss://eservices.scega.gov.sa; " +
        "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://platform.twitter.com https://www.linkedin.com https://form.jotform.com https://*.jotform.com; " +
        "worker-src 'none'; frame-ancestors 'none'; form-action 'self';";

    public void ProcessRequest(HttpContext context)
    {
        byte[] bytes = new byte[18];
        using (RNGCryptoServiceProvider rng = new RNGCryptoServiceProvider()) { rng.GetBytes(bytes); }
        string nonce = Convert.ToBase64String(bytes);

        string html = File.ReadAllText(context.Server.MapPath("~/index.html"))
                          .Replace("__CSP_NONCE__", nonce);

        HttpResponse res = context.Response;
        res.ContentType = "text/html";
        res.Charset = "utf-8";
        res.Cache.SetCacheability(HttpCacheability.NoCache);
        res.Cache.SetNoStore();
        res.AddHeader("Content-Security-Policy", Policy.Replace("{NONCE}", nonce));
        res.Write(html);
    }

    public bool IsReusable { get { return true; } }
}
```

The `sha256-QujeFk…` hash in `script-src` is the hash of the inline Google Analytics snippet in `index.html`. If that snippet changes, even by whitespace, the hash must be recalculated.

### 2. `web.config`

In the old `web.config`, IIS serves `index.html` as a plain file and attaches a fixed CSP header. In the new one, every page request goes through `spa-index.ashx`, which fills in the nonce and sends the CSP header itself.

#### What changes

| # | Change | Old `web.config` | New `web.config` |
|---|---|---|---|
| 1 | "Angular Routes" rule: where application routes (`/login`, `/orders/123`, …) are rewritten to | `<action type="Rewrite" url="/" />` | `<action type="Rewrite" url="/spa-index.ashx" />` |
| 2 | New "SPA Index" rule for `/` and `/index.html` | Does not exist | `<match url="^(index\.html)?$" />` rewritten to `/spa-index.ashx` |
| 3 | `Content-Security-Policy` header | Fixed `<add name="Content-Security-Policy" …>` in `customHeaders` | The `<add>` is deleted; the handler sends the header. The `<remove>` lines stay |
| 4 | `X-Content-Type-Options: nosniff` | Missing from the last deployed version | Added back |

What does **not** change: the "API Reverse Proxy" rule, `Strict-Transport-Security`, the removal of `X-Powered-By`, and the way JS, CSS, images and fonts are served (directly by IIS, as static files).

The policy itself also changes, but it now lives in the `Policy` string of `spa-index.ashx`, not in `web.config`:

| Directive | Old (in `web.config`) | New (in `spa-index.ashx`) |
|---|---|---|
| `style-src-elem` | `'self' 'unsafe-inline'` | `'self' 'nonce-<random per request>'` |
| `script-src` | includes `'sha256-MhtPZ…'` and `'unsafe-hashes'` | both dropped; the current build has no inline `onload` handler |

#### Why each change is needed

- **Change 1.** Application routes exist only inside Angular, so IIS has to answer them with the page. That page must now come from the handler, or the nonce placeholder is never replaced.
- **Change 2.** The "Angular Routes" rule skips real files and folders so that static assets are served directly. `/` is a real folder and `/index.html` is a real file, so that rule skips them too. Without the "SPA Index" rule, those two addresses would return the raw `index.html`: placeholder not replaced, and no CSP header at all. This is why `/spa-index.ashx` appears as a rewrite target twice.
- **Change 3.** If both the handler and `customHeaders` send a policy, the browser enforces both, and the fixed one without a nonce blocks the styles again.

Rule order matters: "API Reverse Proxy" first, then "SPA Index", then "Angular Routes".

#### Full file

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <clear />
        <rule name="API Reverse Proxy" stopProcessing="true">
          <match url="^api/(.*)" />
          <action type="Rewrite" url="https://be.dev3pillars.org:25001/api/{R:1}" appendQueryString="true" />
        </rule>
        <rule name="SPA Index" stopProcessing="true">
          <match url="^(index\.html)?$" />
          <action type="Rewrite" url="/spa-index.ashx" />
        </rule>
        <rule name="Angular Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/spa-index.ashx" />
        </rule>
      </rules>
    </rewrite>
    <httpProtocol>
      <customHeaders>
        <remove name="Content-Security-Policy" />
        <remove name="Content-Security-Policy-Report-Only" />
        <remove name="X-Powered-By" />
        <add name="X-Content-Type-Options" value="nosniff" />
        <remove name="Strict-Transport-Security" />
        <add name="Strict-Transport-Security" value="max-age=31536000" />
      </customHeaders>
    </httpProtocol>
  </system.webServer>
</configuration>
```

### Interim `web.config` (in use until the handler works)

Same rewrite rules as before the change (`Angular Routes` rewrites to `/`), with this static header. Scripts are strict; styles still allow `'unsafe-inline'`.

The header on the server on 2026-11-24 also lists `'sha256-MhtPZXr7+LpJUY5qtMutB+qWfQtMaPccfe7QXtCcEYc=' 'unsafe-hashes'` in `script-src`. Those allowed the inline `onload` handler of older builds; the current build has no such handler, so they can be removed as shown here.

```xml
<add name="Content-Security-Policy"
     value="default-src 'self'; media-src 'self' blob:; script-src 'self' 'sha256-QujeFkuoWEwiCDyO08ws/cm6jB1RNEyUQCmcDLKPnxY=' https://www.googletagmanager.com https://platform.twitter.com https://platform.linkedin.com; style-src 'self' https://fonts.googleapis.com; style-src-elem 'self' 'unsafe-inline'; style-src-attr 'self' 'unsafe-hashes'; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://www.googletagmanager.com https://www.google-analytics.com; connect-src 'self' https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com wss://eservices.scega.gov.sa; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://platform.twitter.com https://www.linkedin.com https://form.jotform.com https://*.jotform.com; worker-src 'none'; frame-ancestors 'none'; form-action 'self';" />
```

## Deployment procedure

1. Build with `npm run build` and check the built `index.html` (see "Build rule").
2. Back up the site folder on the server, including `web.config`.
3. Replace the site files with the contents of `dist/eservice-external-frontend/browser/`. **Keep `web.config` and `spa-index.ashx`**; they are not part of the build output.
4. Open the site with Ctrl+F5 and confirm it renders normally.

First-time switch to the nonce policy:

5. With the interim `web.config` still in place, open `https://<site>/spa-index.ashx` directly. The app must load from that URL, and the response must carry a `Content-Security-Policy` header with a `nonce-…` value that changes on each refresh.
6. Only then replace `web.config` with the handler version above.
7. Run the verification script.

Rollback: put the backed-up `web.config` back. The site returns to the interim policy immediately.

## Open issue: `spa-index.ashx` returns 404

When `web.config` was switched to the handler, every page returned "404 - File or directory not found". ASP.NET 4.8 and the app pool were then confirmed correct, so the remaining suspects are about the file itself:

- it is missing from the folder the site actually serves. The server hosts two sites, `scega-external` and `scega-external-test`; check which one is bound to `external.dev3pillars.org` (IIS Manager → site → Bindings, then right-click → Explore);
- it was saved as `spa-index.ashx.txt` (enable "File name extensions" in File Explorer);
- it has a different name than exactly `spa-index.ashx`.

Opening `http://localhost/spa-index.ashx` in a browser on the server shows the detailed IIS error (404.0 = file not found, 404.3 = no handler for `.ashx`).

## Verification script

Run in PowerShell from any machine that can reach the site. It checks the CSP only; it is not a full vulnerability scan.

```powershell
[Net.ServicePointManager]::SecurityProtocol = 'Tls12'
$url = 'https://external.dev3pillars.org/login'

$r1 = Invoke-WebRequest $url -UseBasicParsing
$r2 = Invoke-WebRequest $url -UseBasicParsing
$csp1 = [string]$r1.Headers['Content-Security-Policy']
$csp2 = [string]$r2.Headers['Content-Security-Policy']
$n1 = [regex]::Match($csp1, "'nonce-([^']+)'").Groups[1].Value
$n2 = [regex]::Match($csp2, "'nonce-([^']+)'").Groups[1].Value

function Check($name, $ok) {
    if ($ok) { Write-Host "PASS  $name" -ForegroundColor Green }
    else     { Write-Host "FAIL  $name" -ForegroundColor Red }
}

Check 'CSP header is present'                      ($csp1 -ne '')
Check 'Only one CSP policy is sent'                (([regex]::Matches($csp1, 'default-src')).Count -eq 1)
Check "No 'unsafe-inline' anywhere"                ($csp1 -notmatch 'unsafe-inline')
Check "No 'unsafe-eval'"                           ($csp1 -notmatch 'unsafe-eval')
Check 'style-src-elem uses a nonce'                ($csp1 -match "style-src-elem[^;]*'nonce-")
Check 'Nonce is long enough (16+ bytes)'           ($n1.Length -ge 22)
Check 'Nonce changes on every request'             ($n1 -ne '' -and $n1 -ne $n2)
Check 'Page HTML carries the same nonce'           ($n1 -ne '' -and $r1.Content -match [regex]::Escape("ngcspnonce=`"$n1`""))
Check 'Placeholder was replaced in the HTML'       ($r1.Content -notmatch '__CSP_NONCE__')
Check 'No inline <style> in the page'              ($r1.Content -notmatch '<style')
Check 'No inline event handlers (onload=)'         ($r1.Content -notmatch '\sonload=')
Check 'X-Content-Type-Options: nosniff'            ($r1.Headers['X-Content-Type-Options'] -eq 'nosniff')
Check 'Strict-Transport-Security is set'           ([string]$r1.Headers['Strict-Transport-Security'] -ne '')
Check 'X-Powered-By is hidden'                     (-not $r1.Headers.ContainsKey('X-Powered-By'))

Write-Host "`nPolicy sent:`n$csp1"
```

| Result | Meaning |
|---|---|
| All PASS | The strict policy is live and the nonce works. |
| FAIL on `unsafe-inline` and on the nonce lines | The site is still on the interim `web.config`. |
| FAIL on "Nonce changes on every request" | The nonce is fixed or cached, which gives no protection. |
| FAIL on "Only one CSP policy is sent" | The static CSP `<add>` is still in `web.config` next to the handler's header. |

## Known limits

- `style-src-attr` has no `'unsafe-inline'`, so inline `style="..."` attributes are blocked (they were before this work too). Three templates use one: `manager-selector`, `generic-checkbox`, `generic-status-icon`. Bindings such as `[style.x]` and `ngStyle` are not affected.
- Google Analytics also calls `https://www.google.com/g/collect`, which is not in `connect-src`. It only affects Analytics.
- Static assets (JS, CSS, images) are served without a CSP header once the handler is in use. CSP applies to documents, so this is expected.
- Any other environment (test, production) needs the same handler and `web.config` change, and any policy difference between environments (for example the `wss://` host) has to be reflected in the handler's `Policy` string.
