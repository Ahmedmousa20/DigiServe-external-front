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