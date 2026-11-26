# Interdimensional Phoenix Fortress

A fictional, five-realm web adventure for the Lost Legacies Live creative universe.
This project restores the narrative DNA of the original Phoenix Fortress Live
prototype, while giving it a completely independent, reusable game module.

**Status:** Interactive single-player prototype. No wallet, token, real auction,
authorization, backend, or production business integration is connected.

## Run locally

Static ESM modules need a local web server:

```sh
python3 -m http.server 8080 --directory dist
```

Visit `http://localhost:8080/`. Run `npm test` for deterministic game-state tests.
No install step, CDN dependency, or framework is required.

## Drop into any HTML, React, Vue, Svelte, or other project

Copy `dist/phoenix-fortress.js` and `dist/fortress-core.js` to a public assets
directory in the host project, preserving their relative paths:

```html
<script type="module" src="/games/phoenix-fortress.js"></script>
<phoenix-fortress instance-id="my-project" storage="local"></phoenix-fortress>
```

The component uses Shadow DOM: its styles cannot overwrite host CSS and the
host's styles do not redefine the game. `instance-id` namespaces local progress.
Use `storage="off"` (the default for programmatic mounts) to keep progress only
in memory or `storage="local"` to opt into browser-local persistence.

Framework integration:

```js
import { mountPhoenixFortress } from "/games/phoenix-fortress.js";

const game = mountPhoenixFortress(document.getElementById("game-slot"), {
  instanceId: "timeauction-fictional-room",
  storage: "off"
});
game.addEventListener("phoenix-fortress:progress", event => {
  console.log(event.detail.state); // No wallet or business side effects.
});
```

Public methods:

- `getSnapshot()`: obtain a structured-cloned versioned state snapshot
- `setSnapshot(snapshot)`: validate and restore a saved state
- `setRealm(id)`: select one of `ember`, `mirror`, `archive`, `storm`, `void`
- `reset()`: start a fresh journey for this component instance

Custom DOM events bubble and cross the shadow boundary:
`phoenix-fortress:progress`, `phoenix-fortress:realm-change`,
`phoenix-fortress:complete`, and `phoenix-fortress:reset`. Each event's
`detail` includes a `source`, `version`, `instanceId`, and `state`.

## Isolated iframe option

Projects that cannot import custom elements can host the `dist/` files and use:

```html
<iframe
  title="Interdimensional Phoenix Fortress"
  src="/games/embed.html?instanceId=guest-room"
  width="100%"
  height="850"
  loading="lazy"
  style="border:0;border-radius:16px">
</iframe>
```

For cross-origin communication, explicitly append an encoded
`parentOrigin=https://your-project.example` to the iframe URL. The child page
then posts `phoenix-fortress:event` and accepts only messages from that parent
origin and window. Commands supported: `getSnapshot`, `setRealm`, `reset`.
Without `parentOrigin`, cross-origin messaging is disabled.

Private ChatGPT Sites links require authorized visitors; for universal embedding,
serve your own copy of the two ESM modules and `embed.html` at a suitable origin.

## Architecture and safety

- **Creative core:** `dist/fortress-core.js` is pure, deterministic state logic.
- **Visual shell:** `dist/phoenix-fortress.js` is a dependency-free Web Component.
- **Standalone app:** `dist/index.html` stores its own progress locally.
- **Iframe isolation:** `dist/embed.html` provides a constrained messaging bridge.
- **Legacy:** the original Flask/Socket.IO Phoenix Fortress Live implementation
  remains untouched in its GitHub repository. See `legacy/README.md`.
- **Interoperability:** adapters can listen to events, but no JUSCR identity,
  Time Engine, Solana, Stripe, or CRDT integration is activated.

The storyworld's sovereignty, wards, and portals are fictional game mechanics.
Never use this client-only state as authentication, authorization, proof of
ownership, financial value, or an immutable audit ledger.
