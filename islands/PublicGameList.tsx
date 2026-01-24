import { useEffect, useState } from "preact/hooks";

type PublicGame = {
  name: string;
  url: string;
};

export default function PublicGameList() {
  const [games, setGames] = useState<PublicGame[]>([]);
  const [selected, setSelected] = useState(0);
  const [launched, setLaunched] = useState<PublicGame | null>(null);

  useEffect(() => {
    fetch("/api/publicGames")
      .then((r) => r.json())
      .then((data) => setGames(data.games ?? []))
      .catch(console.error);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (launched) return;
      if (e.key === "ArrowDown") {
        setSelected((i) => Math.min(i + 1, games.length - 1));
      }
      if (e.key === "ArrowUp") {
        setSelected((i) => Math.max(i - 1, 0));
      }
      if (e.key === "Enter") {
        setLaunched(games[selected]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [games, selected, launched]);

  if (launched) {
    return (
      <div style={{ width: "100vw", height: "100vh" }}>
        <iframe
          src={launched.url}
          title={launched.name}
          style={{ width: "100%", height: "100%", border: "none" }}
          allow="fullscreen gamepad"
        />
      </div>
    );
  }

  return (
    <main style={{ padding: 24 }}>
      <h1>Public Games</h1>
      {games.length === 0 && <p>Loading games…</p>}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {games.map((game, i) => (
          <li
            key={game.url}
            style={{
              padding: "12px 16px",
              marginBottom: 8,
              borderRadius: 8,
              background: i === selected ? "#0d6efd" : "#222",
              color: i === selected ? "#fff" : "#ccc",
              cursor: "pointer",
            }}
            onClick={() => setLaunched(game)}
          >
            {game.name}
          </li>
        ))}
      </ul>
      <p style={{ opacity: 0.6 }}>↑ ↓ to select · Enter to launch</p>
    </main>
  );
}
