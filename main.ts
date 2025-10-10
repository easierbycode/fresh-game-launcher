// fresh-game-launcher - a Fresh 2.0 application by easierbycode (unlicensed)
import { App, staticFiles } from "fresh";

export const app = new App({ debug: false })
  .use(staticFiles())
  .fsRoutes();