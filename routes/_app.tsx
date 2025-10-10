// ❌ wrong
// import { AppProps } from "@fresh/core/server";

// ✅ Fresh 2
import type { AppProps } from "fresh";            // or: from "@fresh/core"
import { Partial } from "fresh/runtime";          // or: from "@fresh/core/runtime"

export default function App({ Component }: AppProps) {
  return (
    <html f-client-nav>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Partial name="app">
          <Component />
        </Partial>
      </body>
    </html>
  );
}
