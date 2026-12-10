// Cloudflare Pages Function: POST /api/hem-unlock
//
// Checks Hem's password against HEM_PASSWORD and, on a match, sends a push
// notification via ntfy.sh (plus an email, if NOTIFY_EMAIL is set; ntfy.sh
// only sends email for a verified account, so that also needs NTFY_TOKEN, an
// access token from ntfy.sh/account). These are
// set as environment variables in the Cloudflare Pages dashboard and never
// live in the repo.
// Remove this file along with src/pages/hem.astro once the gift is sent.

type Env = {
  HEM_PASSWORD?: string;
  NTFY_TOPIC?: string;
  NOTIFY_EMAIL?: string;
  NTFY_TOKEN?: string;
};

const MAX_BODY_BYTES = 2048;

const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });

export const onRequest = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) => {
  if (request.method !== "POST") {
    return json({ ok: false, error: "method not allowed" }, 405);
  }

  if (!env.HEM_PASSWORD || !env.NTFY_TOPIC) {
    return json({ ok: false, error: "not configured" }, 500);
  }

  const declared = Number(request.headers.get("Content-Length") ?? 0);
  if (declared > MAX_BODY_BYTES) {
    return json({ ok: false, error: "too large" }, 413);
  }
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    return json({ ok: false, error: "too large" }, 413);
  }

  let password = "";
  let note = "";
  try {
    const body = JSON.parse(raw);
    password = typeof body.password === "string" ? body.password : "";
    note = typeof body.note === "string" ? body.note.trim() : "";
  } catch {
    return json({ ok: false, error: "bad request" }, 400);
  }

  if (normalize(password) !== normalize(env.HEM_PASSWORD)) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return json({ ok: false });
  }

  // JSON publish rather than headers, since header values can't carry emoji.
  const publish = (email?: string) =>
    fetch("https://ntfy.sh/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Only the email attempt carries the token, so a bad or revoked
        // token can't also break the push-only retry below.
        ...(email &&
          env.NTFY_TOKEN && { Authorization: `Bearer ${env.NTFY_TOKEN}` }),
      },
      body: JSON.stringify({
        topic: env.NTFY_TOPIC,
        title: "Hem unlocked his gift 🎁",
        message: note || "(no note)",
        tags: ["gift"],
        priority: 4,
        ...(email && { email }),
      }),
    });

  // ntfy rejects the whole message if it can't send the email (e.g. its
  // daily email limit), so retry without it to make sure the push lands.
  const email = env.NOTIFY_EMAIL?.trim();
  let notify = await publish(email);
  if (!notify.ok && email) {
    console.error(
      `ntfy rejected the email publish (${notify.status}): ${await notify.text()}`,
    );
    notify = await publish();
  }
  if (!notify.ok) {
    return json({ ok: false, error: "notify failed" }, 502);
  }

  return json({ ok: true });
};
