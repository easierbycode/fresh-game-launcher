
import { Handlers } from "fresh";


export const handler: Handlers = {
  async POST(ctx) {
    try {
      const formData = await ctx.req.formData();
      const repo = formData.get("repo") as string;
      const branch = formData.get("branch") as string;
      const subdir = formData.get("subdir") as string;
      const name = formData.get("name") as string | null;

      if (!repo) {
        return new Response(JSON.stringify({ ok: false, error: "repo is required" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }

      const args = [
        "run",
        "-A",
        "scripts/add_game_from_github.ts",
        "--repo",
        repo,
        "--branch",
        branch || "main",
        "--subdir",
        subdir || "root",
      ];
      if (name) {
        args.push("--name", name);
      }

      const command = new Deno.Command(Deno.execPath(), {
        args,
        stderr: "piped",
        stdout: "piped",
      });

      const { code, stdout, stderr } = await command.output();
      const output = new TextDecoder().decode(stdout);
      const errorOutput = new TextDecoder().decode(stderr);

      if (code !== 0) {
        console.error("Script execution failed:", errorOutput);
        // Try to parse the error output as JSON, otherwise return the raw string
        try {
          const errJson = JSON.parse(errorOutput);
          return Response.json(errJson, { status: 500 });
        } catch {
          return Response.json({ ok: false, error: errorOutput || "Script failed with no output" }, { status: 500 });
        }
      }

      // The script's successful output is expected to be a JSON string
      const result = JSON.parse(output);
      return Response.json(result);

    } catch (e) {
      console.error("API route error:", e);
      const msg = e instanceof Error ? e.message : "Internal Server Error";
      return Response.json({ ok: false, error: msg }, { status: 500 });
    }
  },
};