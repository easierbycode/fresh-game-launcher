// routes/api/games.ts
import type { Handlers } from "fresh";

/**
 * Types matching the launcher's GameEntry structure
 */
export type SourceInfo = {
  source: "github" | "url" | "zip";
  repo?: string;
  branch?: string;
  url?: string;
  subdir?: string;
};

export type RecommendedButton = {
  label: string;
  mapsTo: string;
  elementId: string;
};

export type GameEntry = {
  id: string;
  name: string;
  path: string;
  urlPath: string;
  hasThumbnail: boolean;
  sourceInfo?: SourceInfo;
  recommendedButtons?: RecommendedButton[];
};

const GAMES_DIR = "games";
const CANDIDATE_MANIFESTS = [
  "codemonkey.json",
  "manifest.json",
  "game.json",
  "meta.json",
] as const;
const THUMBNAIL_NAME = "thumbnail.png";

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

async function discoverGames(): Promise<GameEntry[]> {
  const out: GameEntry[] = [];

  if (!(await dirExists(GAMES_DIR))) return out;

  for await (const entry of Deno.readDir(GAMES_DIR)) {
    if (!entry.isDirectory) continue;

    const id = entry.name;
    const fsPath = `${GAMES_DIR}/${id}`;
    const thumbnailPath = `${fsPath}/${THUMBNAIL_NAME}`;

    // Check for thumbnail
    const hasThumbnail = await fileExists(thumbnailPath);

    // Find and parse metadata file
    let raw: string | null = null;
    for (const name of CANDIDATE_MANIFESTS) {
      const p = `${fsPath}/${name}`;
      if (await fileExists(p)) {
        raw = await readTextFile(p);
        break;
      }
    }

    let metadata: {
      sourceInfo?: SourceInfo;
      recommendedButtons?: RecommendedButton[];
    } = {};
    if (raw) {
      try {
        metadata = JSON.parse(raw);
      } catch {
        // non-fatal; fall back to empty metadata
      }
    }

    const name = id.replace(/[-_]/g, " ");

    out.push({
      id,
      name,
      path: fsPath,
      urlPath: `/games/${id}/`,
      hasThumbnail,
      sourceInfo: metadata.sourceInfo,
      recommendedButtons: metadata.recommendedButtons,
    });
  }

  // Sort alphabetically by name
  out.sort((a, b) => a.name.localeCompare(b.name));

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
  HEAD() {
    return new Response(null, { status: 204 });
  },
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