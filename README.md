# The Game of Life: Bex's Balancing Act

A juggling game about real life. Bex has six jobs on the go, and every one of them drains all day long:

| Tile | Mini-game |
| --- | --- |
| 🍱 **Lunches** | Book school dinners: tap the meal each kid is thinking of, Monday to Friday |
| 💼 **Agency** | Run the recruitment agency: does the candidate fit the client's job? Place or pass |
| 💪 **Workout** | Takes turns between **weights** (tap LIFT in the green zone) and **dance class** (hit the arrows on the beat) |
| 💩 **Cat trays** | Scoop every poo, but don't poke the cats sitting in the trays |
| 🐾 **Pets** | Four cats and two dogs want food, walks, play and cuddles. Get to each one before its ring runs out |
| 🛒 **Shopping** | Grab what's on the list from the moving shelves, and nothing else |

## How it plays

- Each level is one day, 7am to 9pm (about 70 seconds). Monday to Sunday is a week, then the next week is faster.
- Tap a tile to do that job. Do it well and its bar fills right up. Bars still drain (at half speed) while you're in a mini-game.
- Random things go wrong: the dog eats a sock, it's PE day and the kit is wet, out of milk again...
- Any bar hitting zero is a **meltdown**. You get 3 coffees to retry a day, and finishing a week gives one back.
- **End of each day:** survive and Bex sneaks off for a kiss with the hubby in the disabled loo 😘. Keep every bar above 40% all day for a **spa day** 🧖‍♀️.
- Scores go on a shared online scoreboard (Everyone) and a per-device board (This device).

Best on a phone held upright. On a computer: keys 1 to 6 open jobs, arrows and space work in the mini-games, P pauses.

## Make it Bex's real life

Near the top of the script in `public/index.html` there's a `CAST` block with the names of Bex, the hubby, the kids, the four cats and the two dogs (plus their colours). Change those and they show up throughout the game.

## Files and hosting

- `public/index.html` is the whole game: plain HTML, CSS and JavaScript with no libraries. Sound and music are made in the browser, so there are no audio files.
- `worker/index.js` is a Cloudflare Worker that serves the game plus the shared scoreboard at `/api/scores`, stored in a SQLite-backed Durable Object.
- `wrangler.jsonc` deploys it as the Worker `thegameoflife`, set up the same way as Jumpy Jumpy.

To play offline, open `public/index.html` in a browser. The shared scoreboard only works once it's deployed.
