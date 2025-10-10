// routes/api/games.ts
import type { Handlers } from "fresh";

/**
 * Shape we return to the client. Adjust as needed to match your launcher UI.
 */
export type GameMeta = {
  id: string;              // folder name (slug)
  title: string;           // from manifest.json (or fallback from folder)
  description?: string;
  author?: string;
  version?: string;
  tags?: string[];
  cover?: string;          // URL to an image under /images or /games/<id>/*
  url?: string;            // canonical play URL if you have one
  updatedAt?: string;      // ISO string
  [key: string]: unknown;  // allow extra fields from manifest
};

const GAMES_DIR = "games";
const CANDIDATE_MANIFESTS = ["manifest.json", "game.json", "meta.json"] as const;
const CANDIDATE_COVERS = ["cover.webp", "cover.png", "cover.jpg", "cover.jpeg"] as const;

async function readTextFile(path: string): Promise<string | null> {
  try {
    return await Deno.readTextFile(path);
  } catch {
    return null;
  }
}

async function fileExists(path: string): Promise<boolean> {
  try {
    const info = await Deno.stat(path);
    return info.isFile;
  } catch {
    return false;
  }
}

async function dirExists(path: string): Promise<boolean> {
  try {
    const info = await Deno.stat(path);
    return info.isDirectory;
  } catch {
    return false;
  }
}

async function discoverGames(): Promise<GameMeta[]> {
  const out: GameMeta[] = [];

  if (!await dirExists(GAMES_DIR)) return out;

  for await (const entry of Deno.readDir(GAMES_DIR)) {
    if (!entry.isDirectory) continue;

    const id = entry.name;
    const base = `${GAMES_DIR}/${id}`;

    // Find a manifest-like file
    let raw: string | null = null;
    let manifestPath = "";
    for (const name of CANDIDATE_MANIFESTS) {
      const p = `${base}/${name}`;
      if (await fileExists(p)) {
        raw = await readTextFile(p);
        manifestPath = p;
        break;
      }
    }

    // Parse manifest (tolerate comments / trailing commas if you use them)
    let manifest: Record<string, unknown> = {};
    if (raw) {
      try {
        manifest = JSON.parse(raw);
      } catch {
        // non-fatal; fall back to directory-derived fields
      }
    }

    // Try to locate a cover image
    let cover = (manifest.cover as string | undefined) ?? undefined;
    if (!cover) {
      for (const c of CANDIDATE_COVERS) {
        const p = `${base}/${c}`;
        if (await fileExists(p)) {
          // serve from the same relative path (Fresh will static-serve /games if you expose it)
          cover = `/${p}`;
          break;
        }
      }
      // Also look under /images/<id>.*
      if (!cover) {
        for (const c of CANDIDATE_COVERS) {
          const p = `images/${id}.${c.split(".").pop()}`;
          if (await fileExists(p)) {
            cover = `/${p}`;
            break;
          }
        }
      }
    }

    // updatedAt comes from manifest or the manifest file mtime (fallback)
    let updatedAt: string | undefined = undefined;
    if (typeof manifest.updatedAt === "string") {
      updatedAt = manifest.updatedAt;
    } else if (manifestPath) {
      try {
        const info = await Deno.stat(manifestPath);
        if (info.mtime) updatedAt = info.mtime.toISOString();
      } catch {
        // ignore
      }
    }

    const title =
      (manifest.title as string | undefined) ??
      id.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

    out.push({
      id,
      title,
      description: manifest.description as string | undefined,
      author: manifest.author as string | undefined,
      version: manifest.version as string | undefined,
      tags: Array.isArray(manifest.tags) ? manifest.tags as string[] : undefined,
      cover,
      url: manifest.url as string | undefined,
      updatedAt,
      ...manifest, // keep any extra fields your older route returned
    });
  }

  // Sort newest first if updatedAt exists, else by title
  out.sort((a, b) => {
    if (a.updatedAt && b.updatedAt) {
      return a.updatedAt < b.updatedAt ? 1 : -1;
    }
    return a.title.localeCompare(b.title);
  });

  return out;
}

export const handler: Handlers = {
  async GET(_req) {
    try {
      const list = await discoverGames();
      return new Response(JSON.stringify({ games: list }), {
        headers: {
          "content-type": "application/json; charset=utf-8",
          // If you need CORS for external callers, uncomment:
          // "access-control-allow-origin": "*",
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      return new Response(JSON.stringify({ error: message }), {
        status: 500,
        headers: { "content-type": "application/json; charset=utf-8" },
      });
    }
  },
  HEAD() { return new Response(null, { status: 204 }); },
  OPTIONS() {
    return new Response(null, {
      status: 204,
      headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET,HEAD,OPTIONS",
      },
    });
  },
};
