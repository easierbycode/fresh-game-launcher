import { Handlers } from "$fresh/server.ts";
import { kv, keys } from "../../kv.ts";

export const handler: Handlers = {
  async GET(req) {
    const url = new URL(req.url);
    const game = url.searchParams.get("game")!;
    const res = await kv.get<number>(keys.highScore(game));
    return Response.json({ score: res.value ?? 0 });
  },

  async POST(req) {
    const { game, score } = await req.json();

    const current = await kv.get<number>(keys.highScore(game));
    if (!current.value || score > current.value) {
      await kv.set(keys.highScore(game), score);
    }

    return Response.json({ ok: true });
  },
};
