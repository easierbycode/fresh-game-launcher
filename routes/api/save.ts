import { Handlers } from "$fresh/server.ts";
import { kv, keys } from "../../kv.ts";

export const handler: Handlers = {
  async GET(req) {
    const url = new URL(req.url);
    const kiosk = url.searchParams.get("kiosk")!;
    const game = url.searchParams.get("game")!;
    const slot = url.searchParams.get("slot")!;
    const res = await kv.get(keys.saveSlot(kiosk, game, slot));
    return Response.json({ data: res.value ?? null });
  },
  async POST(req) {
    const { kiosk, game, slot, data } = await req.json();
    await kv.set(keys.saveSlot(kiosk, game, slot), data);
    return Response.json({ ok: true });
  },
};
