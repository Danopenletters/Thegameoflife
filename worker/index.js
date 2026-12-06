// The Game of Life: serves the game, plus a small shared scoreboard at /api/scores.
// Scores live in one SQLite-backed Durable Object, so there's nothing to set up in the dashboard.
import { DurableObject } from "cloudflare:workers";

const MAX_SCORE = 5_000_000;
const KEEP = 50;
const BAD = ["fuck", "shit", "cunt", "bitch", "wank", "piss", "dick", "cock", "twat", "slag", "nigg", "fag", "rape"];

function cleanName(raw) {
  const name = String(raw || "").replace(/[^\p{L}\p{N} _.'!-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 12);
  if (!name) return null;
  const map = { "!": "i", "1": "i", "|": "i", "3": "e", "4": "a", "@": "a", "0": "o", "$": "s", "5": "s", "7": "t", "8": "b" };
  const squashed = name.toLowerCase().replace(/[!1|34@0$578]/g, (ch) => map[ch]).replace(/[^a-z]/g, "");
  if (BAD.some((w) => squashed.includes(w))) return null;
  return name;
}

export class ScoreBoard extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec(`CREATE TABLE IF NOT EXISTS scores(
      run TEXT PRIMARY KEY, name TEXT NOT NULL, score INTEGER NOT NULL, stop TEXT NOT NULL, at INTEGER NOT NULL)`);
  }
  top(limit = 20) {
    return this.ctx.storage.sql
      .exec("SELECT name, score, stop, at FROM scores ORDER BY score DESC, at ASC LIMIT ?", limit)
      .toArray();
  }
  add(entry) {
    const now = Date.now();
    // one row per game ("run"); a better score from the same run replaces the old one
    this.ctx.storage.sql.exec(
      `INSERT INTO scores(run, name, score, stop, at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(run) DO UPDATE SET name = excluded.name, score = excluded.score, stop = excluded.stop, at = excluded.at
       WHERE excluded.score > scores.score`,
      entry.run, entry.name, entry.score, entry.stop, now
    );
    this.ctx.storage.sql.exec(
      "DELETE FROM scores WHERE run NOT IN (SELECT run FROM scores ORDER BY score DESC, at ASC LIMIT ?)", KEEP
    );
    return this.top();
  }
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/scores") return env.ASSETS.fetch(request);
    const board = env.SCORES.get(env.SCORES.idFromName("global"));
    if (request.method === "GET") return json(await board.top());
    if (request.method !== "POST") return json({ error: "method" }, 405);
    let body;
    try { body = await request.json(); } catch { return json({ error: "bad json" }, 400); }
    const name = cleanName(body.name);
    const score = Math.round(Number(body.score));
    const stop = String(body.stop || "").slice(0, 30);
    const run = String(body.run || "").replace(/[^0-9a-z]/gi, "").slice(0, 24);
    if (!name) return json({ error: "name" }, 400);
    if (!Number.isFinite(score) || score <= 0 || score > MAX_SCORE || !run) return json({ error: "score" }, 400);
    return json(await board.add({ name, score, stop, run }));
  },
};
