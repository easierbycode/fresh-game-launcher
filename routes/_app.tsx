// ❌ wrong
// import { AppProps } from "@fresh/core/server";

// ✅ Fresh 2
import type { AppProps } from "fresh";            // or: from "@fresh/core"
import { Partial } from "fresh/runtime";          // or: from "@fresh/core/runtime"

export default function App({ Component }: AppProps) {
  return (
    <html f-client-nav>
      <head />
      <body>
        <Partial name="app">
          <Component />
        </Partial>
      </body>
    </html>
  );
}
