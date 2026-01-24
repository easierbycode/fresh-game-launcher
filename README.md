# Fresh project

Your new Fresh project is ready to go. You can follow the Fresh "Getting
Started" guide here: https://fresh.deno.dev/docs/getting-started

### Usage

Make sure to install Deno:
https://docs.deno.com/runtime/getting_started/installation
### Save-game Slots per Kiosk  

The launcher and games can persist save-game data per kiosk using Deno KV. Each kiosk has its own namespace for saves, keyed by game and slot name. The backend exposes a REST API at `/api/save` with `GET` and `POST` methods.  

#### Save slot key structure  
The KV keys are defined by `keys.saveSlot(kioskId, game, slot)` in `kv.ts`. This results in a key path like `["kiosks", kioskId, "saves", game, slot]`.  

#### Saving game data  
Send a POST request to `/api/save` with a JSON body containing:  

```json  
{  
  "kioskId": "kiosk1",  
  "game": "evil-invaders",  
  "slot": "slot1",  
  "data": { "level": 3, "score": 1200 }  
}  
```  

This stores the `data` object under that key. You can store any serializable object.  

#### Loading game data  
Send a GET request to `/api/save?kioskId=kiosk1&game=evil-invaders&slot=slot1` to retrieve the saved data. If no data exists, the API returns `{ "data": null }`.  

Use this mechanism to implement save/load functionality in your games across sessions and reboots.


Then start the project in development mode:

```
deno task dev
```

This will watch the project directory and restart as necessary.


### Clone and deploy

Deploy your own version of this example with a couple of clicks

[![Deploy on Deno](https://deno.com/button)](https://app.deno.com/new?clone=https://github.com/denoland/examples&path=with-fresh)
