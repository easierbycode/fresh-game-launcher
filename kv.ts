export const kv = await Deno.openKv();

export const keys = {
  launcherState: () => ["launcher", "state"],
  playCount: (game: string) => ["games", game, "plays"],
  highScore: (game: string) => ["games", game, "highScore"],
  publicGames: () => ["public", "games"],
};
