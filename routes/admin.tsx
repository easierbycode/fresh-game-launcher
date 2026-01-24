import { kv, keys } from "../kv.ts";
import { Head } from "fresh/runtime";

export default async function AdminPage() {
  const entries: { game: string; plays: number; highScore: number }[] = [];
  for await (const entry of kv.list({ prefix: ["games"] })) {
    const [_, game, key] = entry.key as [string, string, string];
    let item = entries.find((e) => e.game === game);
    if (!item) {
      item = { game, plays: 0, highScore: 0 };
      entries.push(item);
    }
    if (key === "plays") {
      item.plays = entry.value as number;
    } else if (key === "highScore") {
      item.highScore = entry.value as number;
    }
  }
  return (
    <>
      <Head>
        <title>Admin Dashboard</title>
      </Head>
      <h1>Admin Dashboard</h1>
      <table>
        <thead>
          <tr>
            <th>Game</th>
            <th>Plays</th>
            <th>High Score</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr>
              <td>{e.game}</td>
              <td>{e.plays}</td>
              <td>{e.highScore}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
