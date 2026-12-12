import { list } from "@vercel/blob";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const passwordHash = String(req.query.passwordHash || "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(passwordHash)) {
    return res.status(400).json({ error: "Bad request." });
  }
  try {
    // No vault for this hash = a new code: empty list, not an error.
    // A new code is how you start, so the client just opens an empty space.
    // Page through ALL vaults: a single list(limit: 100) call stops seeing
    // the newest vault once a code has been saved more than 100 times,
    // which would silently roll the notes back to an old version.
    const blobs = [];
    let cursor;
    do {
      const page = await list({ prefix: `vaults/${passwordHash}/`, limit: 1000, cursor });
      blobs.push(...page.blobs);
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);

    res.setHeader("Cache-Control", "no-store");
    if (!blobs.length) {
      return res.status(200).json({ notes: [] });
    }
    // Newest vault wins. Every save writes a new pathname, so older
    // vaults are still there if a list result is briefly stale.
    blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    const r = await fetch(blobs[0].url, { cache: "no-store" });
    if (!r.ok) {
      // Do NOT pretend the code is empty here: the client would open an
      // empty space and its next save would bury the real notes under a
      // newer, emptier vault. Fail loudly so the client retries instead.
      return res.status(502).json({ error: "Could not open. Try again." });
    }
    const data = await r.json().catch(() => null);
    if (!data || !Array.isArray(data.notes)) {
      return res.status(502).json({ error: "Could not open. Try again." });
    }
    const notes = data.notes.filter((n) => n && typeof n.id === "string" && n.payload);
    return res.status(200).json({ notes });
  } catch (e) {
    console.error("api/open failed:", e && e.message ? e.message : e);
    return res.status(500).json({ error: "Could not open. Try again." });
  }
}
