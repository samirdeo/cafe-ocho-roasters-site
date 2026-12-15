// Password lock for the whole site, checked on Vercel's servers before any page is sent.
// The password itself is NOT in this code. It is read from the Vercel environment variable SITE_PASSWORD
// (Vercel project > Settings > Environment Variables). If SITE_PASSWORD is not set, the site stays locked.
// To remove the lock later, delete this file and redeploy.

export const config = { matcher: "/:path*" };

const COOKIE = "ocho_gate";
const MAX_AGE = 60 * 60 * 24 * 30; // stay unlocked for 30 days on that device

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
const passKey = pw => sha256("cafe-ocho-gate-v1|" + pw);

function readCookie(req, name) {
  const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return m ? decodeURIComponent(m[1]) : null;
}

function gatePage(message, status = 401) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Café Ocho Roasters</title>
<link rel="icon" href="/assets/logo.webp" type="image/webp">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zilla+Slab:wght@600;700&family=Geist:wght@400;500&display=swap">
<style>
:root{--bg:#f1e1c6;--surface:#e8d3b2;--ink:#3a2216;--muted:#86644f;--line:#d6bc96;--copper:#a9603f;--signal:#a83a2a}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:var(--bg);color:var(--ink);
  font:16px/1.5 "Geist",system-ui,sans-serif;background-image:radial-gradient(#d3b78e 1.2px,transparent 1.3px);background-size:14px 14px}
.card{width:min(380px,100%);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:32px 28px;display:grid;gap:18px;justify-items:center;text-align:center}
img{width:84px;height:84px;border-radius:50%}
h1{margin:0;font:700 28px/1.1 "Zilla Slab",Georgia,serif;color:var(--copper);letter-spacing:.03em}
p{margin:0;color:var(--muted)}
form{display:grid;gap:12px;width:100%}
input{font:inherit;font-size:16px;padding:12px 14px;border:1px solid var(--line);border-radius:4px;background:#fff8ec;color:var(--ink);width:100%}
input:focus{outline:2px solid var(--copper);outline-offset:2px}
button{font:500 14px "Geist",sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:13px;border-radius:999px;border:0;background:var(--ink);color:var(--bg);cursor:pointer}
.err{color:var(--signal);min-height:1.5em;font-size:14px}
</style></head><body>
<main class="card">
  <img src="/assets/logo.webp" alt="Café Ocho Roasters">
  <h1>CAFÉ OCHO ROASTERS</h1>
  <p>This site is in private preview. Enter the password to continue.</p>
  <form method="post" action="/__unlock">
    <label for="pw" style="position:absolute;left:-9999px">Password</label>
    <input id="pw" name="password" type="password" autocomplete="current-password" placeholder="Password" required autofocus>
    <button type="submit">Enter</button>
    <span class="err" role="alert">${message || ""}</span>
  </form>
</main></body></html>`;
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" }
  });
}

export default async function middleware(request) {
  const url = new URL(request.url);
  // The gate page itself needs the logo
  if (url.pathname === "/assets/logo.webp") return;

  const secret = process.env.SITE_PASSWORD;
  if (!secret) return gatePage("The site is locked.", 503);
  const expected = await passKey(secret);

  if (url.pathname === "/__unlock" && request.method === "POST") {
    let given = "";
    try { given = String((await request.formData()).get("password") || ""); } catch (e) {}
    if ((await passKey(given)) !== expected) return gatePage("That password isn't right. Try again.");
    return new Response(null, {
      status: 303,
      headers: {
        location: "/",
        "set-cookie": `${COOKIE}=${expected}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
        "cache-control": "no-store"
      }
    });
  }

  if (readCookie(request, COOKIE) === expected) return; // unlocked: serve the site as normal
  return gatePage("");
}
