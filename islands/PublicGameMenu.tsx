import { h } from "preact";
import { useState, useEffect } from "preact/hooks";

export default function PublicGameMenu() {
  const [games, setGames] = useState<{ name: string; url: string }[]>([]);
  const [selected, setSelected] = useState(0);
  const [activeGame, setActiveGame] = useState<{ name: string; url: string } | null>(null);

  // Fetch games list on mount
  useEffect(() => {
    async function fetchGames() {
      try {
        const res = await fetch("/api/publicGames");
        const data = await res.json();
        setGames(data.games || []);
      } catch (err) {
        console.error(err);
      }
    }
    fetchGames();
  }, []);

  // Keyboard navigation
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (games.length === 0) return;
      if (e.key === "ArrowUp") {
        setSelected((i) => (i - 1 + games.length) % games.length);
      }
      if (e.key === "ArrowDown") {
        setSelected((i) => (i + 1) % games.length);
      }
      if (e.key === "Enter") {
        setActiveGame(games[selected]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [games, selected]);

  // Gamepad navigation
  useEffect(() => {
    let frame: number;
    function pollGamepad() {
      const gps = navigator.getGamepads?.();
      if (gps) {
        const gp = gps[0];
        if (gp && games.length > 0) {
          const up = gp.buttons[12]?.pressed;
          const down = gp.buttons[13]?.pressed;
          const select = gp.buttons[0]?.pressed;
          if (up) {
            setSelected((i) => (i - 1 + games.length) % games.length);
          }
          if (down) {
            setSelected((i) => (i + 1) % games.length);
          }
          if (select) {
            setActiveGame(games[selected]);
          }
        }
      }
      frame = requestAnimationFrame(pollGamepad);
    }
    pollGamepad();
    return () => cancelAnimationFrame(frame);
  }, [games, selected]);

  return (
    <div>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {games.map((game, index) => (
          <li
            key={game.url}
            style={{
              padding: "4px 8px",
              background: index === selected ? "#eee" : "transparent",
            }}
          >
            {game.name}
          </li>
        ))}
      </ul>
      {activeGame && (
        <iframe
          src={activeGame.url}
          style={{ width: "100%", height: "600px", border: "none" }}
        />
      )}
    </div>
  );
}
