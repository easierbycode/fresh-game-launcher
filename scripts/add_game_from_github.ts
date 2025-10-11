
import { copy, ensureDir } from "@std/fs";
import { join } from "@std/path";
import { parseArgs } from "@std/cli/parse-args";


const GAMES_DIR = "games";

async function extractArchiveToDir(
  archiveBytes: Uint8Array,
  archiveName: string,
  targetDir: string,
  subdirHint?: string,
) {
  await ensureDir(targetDir);
  const name = archiveName.toLowerCase();
  const extractRoot = await Deno.makeTempDir();
  const tmpArchive = await Deno.makeTempFile();
  await Deno.writeFile(tmpArchive, archiveBytes);

  let extracted = false;
  if (name.endsWith(".zip")) {
    const command = new Deno.Command("unzip", {
      args: ["-q", "-o", tmpArchive, "-d", extractRoot],
      stderr: "inherit",
      stdout: "inherit",
    });
    const { success } = await command.output();
    extracted = success;
  }

  if (!extracted) {
    throw new Error("Failed to extract archive. Ensure 'unzip' is in your PATH.");
  }

  let base = extractRoot;
  const topLevel = [];
  for await (const e of Deno.readDir(extractRoot)) {
    topLevel.push(e.name);
  }
  if (topLevel.length === 1) {
    base = join(extractRoot, topLevel[0]);
  }
  if (subdirHint && subdirHint !== "root") {
    base = join(base, subdirHint);
  }

  await copy(base, targetDir, { overwrite: true });
  await Deno.remove(extractRoot, { recursive: true });
  await Deno.remove(tmpArchive);
}

async function downloadFromGithub(repo: string, branch: string): Promise<Uint8Array> {
  const match = repo.match(/github\.com\/(.+?)\/(.+?)(?:\.git)?$/);
  if (!match) throw new Error("Invalid GitHub repository URL");
  const [, owner, repoName] = match;
  const zipUrl = `https://codeload.github.com/${owner}/${repoName}/zip/refs/heads/${branch}`;
  const resp = await fetch(zipUrl);
  if (!resp.ok) {
    throw new Error(`Failed to download from ${zipUrl}: ${resp.statusText}`);
  }
  return new Uint8Array(await resp.arrayBuffer());
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function main() {
  const flags = parseArgs(Deno.args, {
    string: ["repo", "branch", "subdir", "name"],
    default: { branch: "main", subdir: "root" },
  });

  const { repo, branch, subdir, name } = flags;

  if (!repo) {
    throw new Error("--repo is a required argument.");
  }

  const repoName = repo.match(/github\.com\/(.+?)\/(.+?)(?:\.git)?$/)?.[2] || 'game';
  const id = slugify(name || repoName);
  const target = join(GAMES_DIR, id);

  const zipBytes = await downloadFromGithub(repo, branch);
  await extractArchiveToDir(zipBytes, `${repoName}.zip`, target, subdir);

  const sourceInfo = { source: "github", repo, branch, subdir };
  const metadataPath = join(target, "codemonkey.json");
  await Deno.writeTextFile(metadataPath, JSON.stringify(sourceInfo, null, 2));

  console.log(JSON.stringify({ ok: true, id }));
}

if (import.meta.main) {
  main().catch((err) => {
    console.error(JSON.stringify({ ok: false, error: err.message }));
    Deno.exit(1);
  });
}
