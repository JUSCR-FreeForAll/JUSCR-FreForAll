# Original Phoenix Fortress Live source — preserved

The earlier prototype was found inside the public GitHub repository
`JUSCR-FreeForAll/JUSCR-FreForAll`, within an AllTimeContract source file
on its `main` branch. It includes:

- A small Flask + Flask-SocketIO web interface titled “Phoenix Fortress Live”
- A `UserStateTracker` realm calculation
- An in-memory `SovereignChain` with glyph/phoenix seal references
- A small SQLite initialization path
- A Time Auction event broadcast and an experimental Socket.IO ping handler

This source is preserved **in its original repository**, without overwriting
its history. It is not used as a production server here. The original file
contains appended shell text and hard-coded, experimental behavior; executing
it as-is would not be a safe restart. It also uses a permissive WebSocket origin
setting and lacks a verified deployment/runtime package.

The new game reuses the creative themes—Phoenix awakening, five gates, a
chronicle of choices, and fortress state—but replaces the live-network claims
with local fictional mechanics. A future server can implement authenticated
multiplayer events behind the exported component interface, after identity,
authorization, privacy, and replay protections are independently verified.

No cryptocurrency or real-value Time Auction effects were copied into this
game. The older code and related independent projects remain untouched.
