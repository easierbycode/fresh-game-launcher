import { Handlers } from "$fresh/server.ts";
import { kv, keys } from "../../kv.ts";

export const handler: Handlers = {
  async POST(req) {
    const { game } = await req.json();

    await kv.set(keys.launcherState(), {
      activeGame: game,
      at: Date.now(),
    });

    await kv.atomic()
      .sum(keys.playCount(game), 1)
      .commit();

    return Response.json({ ok: true });
  },
};
