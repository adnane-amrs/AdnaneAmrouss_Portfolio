import { NextResponse } from "next/server";

/**
 * Contact form → private Google Sheet.
 *
 * The browser posts here; this route checks the message and forwards it to a Google Apps Script web
 * app (docs/contact-sheet/Code.gs) that appends a row to the sheet and emails a notification.
 * The script URL and the shared secret live only in the server environment (Vercel settings,
 * .env.local), never in the browser or the repo. Message contents are never logged or stored here.
 */

const WEBHOOK_URL = process.env.SHEETS_WEBHOOK_URL;
const SECRET = process.env.SHEETS_SECRET;

const LIMITS = { name: 100, email: 200, message: 5000, project: 120 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Best-effort flood guard (per server instance): at most 5 messages per address every 10 minutes.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 1000) recent.clear(); // keep memory bounded
  return hits.length > MAX_PER_WINDOW;
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export async function POST(request: Request) {
  if (!WEBHOOK_URL || !SECRET) {
    // Not set up yet: the form falls back to opening the visitor's email app.
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  // Honeypot: a hidden field people never see. Bots fill it in; pretend it worked and drop it.
  if (text(body.botcheck)) return NextResponse.json({ ok: true });

  const name = text(body.name);
  const email = text(body.email);
  const message = text(body.message);
  const project = text(body.project);
  const locale = body.locale === "fr" ? "fr" : "en";

  if (
    !name ||
    !message ||
    name.length > LIMITS.name ||
    email.length > LIMITS.email ||
    message.length > LIMITS.message ||
    project.length > LIMITS.project ||
    !EMAIL_RE.test(email)
  ) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });

  try {
    const res = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: SECRET, name, email, message, project, locale }),
      redirect: "follow", // Apps Script answers through a redirect
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const result = (await res.json().catch(() => null)) as { ok?: boolean } | null;
    if (!res.ok || !result?.ok) throw new Error("sheet");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "delivery" }, { status: 502 });
  }
}
