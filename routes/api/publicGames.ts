import { Handlers } from "$fresh/server.ts";
import { kv, keys } from "../../kv.ts";

export const handler: Handlers = {
  async GET() {
    const res = await kv.get<any[]>(keys.publicGames());
    let games = res.value ?? [];
    // If list is empty, initialize with default game
    if (games.length === 0) {
      games = [
        { name: "Abobo", url: "https://easierbycode.github.io/abobo" },
      ];
      await kv.set(keys.publicGames(), games);
    }
    return Response.json({ games });
  },

  async POST(req) {
    const { name, url } = await req.json();
    const current = await kv.get<any[]>(keys.publicGames());
    const list = current.value ?? [];
    list.push({ name, url });
    await kv.set(keys.publicGames(), list);
    return Response.json({ ok: true });
  },
};
