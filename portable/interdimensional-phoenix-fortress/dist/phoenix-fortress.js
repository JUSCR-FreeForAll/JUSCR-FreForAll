import {
  REALMS, FORTRESS_VERSION, newFortressState, restoreFortressState,
  realmFor, selectRealm, chooseFortressPath, completionCount, isAwakened
} from "./fortress-core.js";

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const positions = {
  ember: [23, 28], mirror: [76, 23], archive: [15, 65],
  storm: [82, 66], void: [50, 85]
};

const CSS = `
  :host {
    display:block; width:100%; min-height:100%; box-sizing:border-box;
    color:#f6e9e1; --gold:#f9c58d; --muted:#b8a6b9;
    font-family:Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    background:#090814; font-size:16px;
  }
  *, *::before, *::after {box-sizing:border-box}
  button {font:inherit; cursor:pointer}
  button:focus-visible {outline:3px solid #fbd38c; outline-offset:4px}
  .shell {isolation:isolate; position:relative; min-height:100vh; overflow:hidden;
    background:radial-gradient(ellipse at 52% 33%,#371e47 0%,#161024 42%,#090814 78%);
    padding:clamp(14px,2.1vw,34px); padding-bottom:24px}
  .shell::before {content:"";position:absolute;inset:0;z-index:-1;opacity:.85;pointer-events:none;
    background-image:radial-gradient(1px 1px at 11% 17%,#fff 99%,transparent),
      radial-gradient(2px 2px at 28% 62%,#e6bff9 99%,transparent),
      radial-gradient(1px 1px at 61% 13%,#fff 99%,transparent),
      radial-gradient(1px 1px at 83% 33%,#ffd0a2 99%,transparent),
      radial-gradient(2px 2px at 94% 75%,#fff 99%,transparent),
      radial-gradient(1px 1px at 38% 91%,#fff 99%,transparent);
    background-size:263px 291px,347px 397px,191px 239px,409px 233px,307px 347px,517px 419px}
  .glow {position:absolute;width:500px;height:500px;top:16%;left:30%;pointer-events:none;
    background:radial-gradient(circle,rgba(242,96,126,.12),transparent 65%);filter:blur(50px);z-index:-1}
  .topbar {display:flex;align-items:center;justify-content:space-between;gap:18px;
    border-bottom:1px solid rgba(255,222,198,.16);padding:0 0 20px;margin-bottom:20px}
  .brand {display:flex;align-items:center;gap:14px}
  .brandmark {width:54px;height:54px;display:grid;place-items:center;border:1px solid #a46c63;
    border-radius:50%;font-size:32px;color:#ffd2a0;box-shadow:inset 0 0 20px #f0744726,0 0 28px #b6555729}
  .eyebrow {font-size:11px;letter-spacing:.31em;font-weight:750;text-transform:uppercase;color:#e8ae8a}
  h1 {font-family:Georgia,"Times New Roman",serif;font-weight:500;letter-spacing:.016em;
    font-size:clamp(22px,2.1vw,34px);line-height:1.13;margin:4px 0}
  .sub {font-size:12px;letter-spacing:.11em;color:#bfa9b8}
  .topright {display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:flex-end}
  .pill {display:inline-flex;align-items:center;gap:8px;border:1px solid #795d66;
    border-radius:100px;padding:10px 14px;color:#efd5c0;background:#1e1428aa;
    font-size:12px;letter-spacing:.08em;text-transform:uppercase}
  .pill .dot {width:7px;height:7px;background:#e5a277;border-radius:50%;box-shadow:0 0 9px #f58c56}
  .tiny-button {background:#261b2c;border:1px solid #76566b;color:#edd7d6;
    border-radius:9px;padding:10px 13px;font-size:12px}
  .tiny-button:hover {background:#3b253a}
  .layout {display:grid;grid-template-columns:minmax(215px,265px) minmax(420px,1fr) minmax(280px,340px);
    gap:18px;align-items:stretch;max-width:1800px;margin:auto}
  .panel {border:1px solid rgba(246,198,178,.16);background:linear-gradient(145deg,#1c1425cc,#110e1bcf);
    border-radius:18px;box-shadow:0 20px 60px #0005;backdrop-filter:blur(12px)}
  .side {padding:24px 20px;display:flex;flex-direction:column;gap:22px}
  .divider {height:1px;background:linear-gradient(90deg,transparent,#895a61a1,transparent)}
  .panel-title {font-size:11px;color:#dfac94;text-transform:uppercase;letter-spacing:.21em;font-weight:750;margin:0 0 14px}
  .character {text-align:center}
  .crest {width:128px;height:128px;margin:10px auto 18px;border-radius:50%;position:relative;
    border:1px solid #d29467;background:radial-gradient(circle,#754056 0%,#33213c 35%,#160f1e 70%);
    box-shadow:0 0 55px #ad58733b,inset 0 0 30px #edba7742;display:grid;place-items:center}
  .crest::before,.crest::after {content:"";position:absolute;inset:8px;border:1px solid #f3bb7944;border-radius:50%}
  .crest::after {inset:18px;border-style:dashed;transform:rotate(28deg)}
  .bird {font-size:65px;color:#ffd39b;filter:drop-shadow(0 0 18px #e48153);line-height:1;transform:rotate(-12deg)}
  .rank {font:20px Georgia,serif;color:#ffe0bf;margin:0 0 6px}
  .rank-sub {font-size:12px;color:var(--muted);line-height:1.5}
  .stat {display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0}
  .stat-label {color:#b6a7b7;font-size:13px}
  .stat-val {font-size:21px;color:#ffe0bb;font-weight:650;font-variant-numeric:tabular-nums}
  .meter {height:7px;border:1px solid #775165;border-radius:20px;overflow:hidden;background:#28182e}
  .meter>span {display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,#b45475,#f4be79);
    box-shadow:0 0 15px #ffa565}
  .mini-note {font-size:12px;line-height:1.6;color:#9f92a6}
  .seal {border:1px solid #7655666e;padding:13px;border-radius:12px;background:#21172992}
  .seal strong {font-family:Georgia,serif;font-size:15px;display:block;color:#ebc29e;margin-bottom:5px}
  .seal p {margin:0;font-size:12px;color:#b6a6b8;line-height:1.5}
  .atlas {min-height:650px;position:relative;overflow:hidden;background:
    radial-gradient(ellipse at 50% 46%,#57304b91,transparent 53%),
    radial-gradient(ellipse at 50% 120%,#ae52753b,transparent 48%),#150f22}
  .atlas:before {content:"";position:absolute;inset:7%;border:1px dashed #c38d8b27;border-radius:50%;
    box-shadow:0 0 0 62px #00000006,inset 0 0 70px #9b517b18;pointer-events:none}
  .atlas:after {content:"";position:absolute;top:9%;left:50%;width:1px;height:82%;
    background:linear-gradient(transparent,#c4a0bf17,transparent);pointer-events:none}
  .atlas-head {position:absolute;top:22px;left:25px;right:25px;z-index:3;display:flex;
    align-items:flex-start;justify-content:space-between;gap:12px}
  .map-label {font-size:11px;letter-spacing:.22em;color:#e1b69d;text-transform:uppercase}
  .map-sub {font-size:12px;color:#ac92b2;margin-top:6px}
  .coord {font-size:11px;letter-spacing:.12em;color:#aa8596;white-space:nowrap}
  .rings {position:absolute;left:50%;top:48%;width:min(65%,380px);aspect-ratio:1;
    border:1px solid #dfa97f33;border-radius:50%;transform:translate(-50%,-50%)}
  .rings:before,.rings:after {content:"";position:absolute;inset:12%;border:1px solid #dfa97f26;border-radius:50%}
  .rings:after {inset:-16%;border-style:dashed;opacity:.7}
  .citadel {position:absolute;top:48%;left:50%;transform:translate(-50%,-50%);
    width:260px;height:320px;opacity:.88;pointer-events:none;filter:drop-shadow(0 25px 30px #0009)}
  .citadel .aura {position:absolute;inset:42px 30px 30px;background:radial-gradient(ellipse,#ffb37752,transparent 69%);
    filter:blur(24px)}
  .citadel .keep {position:absolute;left:68px;bottom:40px;width:122px;height:148px;background:
    linear-gradient(90deg,#271629,#54314b 50%,#201527);clip-path:polygon(0 20%,50% 0,100% 20%,100% 100%,0 100%);
    border-bottom:2px solid #a96664;box-shadow:inset 0 0 40px #f1957459}
  .citadel .tower {position:absolute;bottom:37px;width:64px;height:185px;background:linear-gradient(90deg,#211527,#63354c,#211527);
    clip-path:polygon(0 14%,50% 0,100% 14%,100% 100%,0 100%)}
  .citadel .tower.left {left:18px}.citadel .tower.right {right:18px}
  .citadel .spire {position:absolute;left:118px;bottom:153px;width:23px;height:132px;
    background:linear-gradient(#ffd8a5,#bb796b 23%,#51314c);clip-path:polygon(50% 0,100% 100%,0 100%);
    filter:drop-shadow(0 0 10px #f3a47f)}
  .citadel .door {position:absolute;left:112px;bottom:40px;width:34px;height:75px;
    border-radius:45% 45% 0 0;background:linear-gradient(#ffd4aa,#f19471,#662a52);
    box-shadow:0 0 27px #ffbc82,0 0 75px #ea8d79}
  .citadel .ground {position:absolute;left:10px;bottom:33px;width:240px;height:10px;border-radius:50%;
    background:#d9898666;box-shadow:0 0 40px #f58a8c}
  .gate {position:absolute;left:var(--x);top:var(--y);transform:translate(-50%,-50%);
    display:flex;flex-direction:column;align-items:center;gap:8px;z-index:2;
    border:0;background:transparent;color:#ebd5cf;min-width:116px;padding:8px}
  .gate .orb {width:57px;height:57px;border-radius:50%;display:grid;place-items:center;
    font-size:28px;font-family:Georgia,serif;color:#ffddbc;
    background:radial-gradient(circle at 40% 30%,#6e4155,#231629 68%);
    border:1px solid #b97b7b;box-shadow:0 0 0 7px #1f15244f,0 0 28px #d66d7050;
    transition:transform .2s,box-shadow .2s}
  .gate:hover .orb,.gate.active .orb {transform:scale(1.12);box-shadow:0 0 0 8px #9e5f5c29,0 0 38px #ffac7978}
  .gate.done .orb {background:radial-gradient(circle,#d59c6b,#603c5c 70%);border-color:#ffcf8f}
  .gate .name {font-size:11px;letter-spacing:.07em;font-weight:700;text-shadow:0 2px 8px #000}
  .gate .state {font-size:10px;color:#d1a5a9;text-transform:uppercase;letter-spacing:.12em}
  .gate.done .state {color:#ffd28f}
  .atlas-bottom {position:absolute;left:25px;right:25px;bottom:20px;display:flex;
    justify-content:space-between;gap:20px;color:#c6aebf;font-size:12px;align-items:flex-end}
  .progress {display:flex;gap:7px}
  .progress span {width:27px;height:5px;border-radius:10px;background:#654653}
  .progress span.filled {background:#f4bc83;box-shadow:0 0 10px #f19d71}
  .realm-panel {padding:25px 23px;display:flex;flex-direction:column;gap:19px}
  .chapter {font-size:11px;color:#e4a789;text-transform:uppercase;letter-spacing:.24em}
  .realm-name {font:30px/1.08 Georgia,"Times New Roman",serif;color:#ffe1c0;margin:10px 0 4px}
  .realm-sub {font:italic 15px Georgia,serif;color:#c6a3b9}
  .lore {font-size:14px;line-height:1.85;color:#cbb9c6;margin:0}
  .choice-list {display:flex;flex-direction:column;gap:10px}
  .choice {display:block;width:100%;text-align:left;color:#e9d4d0;background:#2b1e32aa;
    border:1px solid #6f4e66;border-radius:13px;padding:14px 15px;transition:.2s}
  .choice:hover:not(:disabled) {background:#473048;border-color:#e0a28e;transform:translateY(-1px)}
  .choice:disabled {cursor:default;opacity:.55}
  .choice strong {display:block;color:#ffe3c3;font-size:14px;margin-bottom:5px}
  .choice small {display:block;color:#b8a5b8;font-size:12px;line-height:1.5}
  .complete-message {border:1px solid #e6b27966;border-radius:12px;padding:17px;
    background:linear-gradient(130deg,#66413e74,#241b2c);color:#ffe1b9;line-height:1.65;font-size:14px}
  .chronicle {margin-top:auto}
  .log-entry {display:grid;grid-template-columns:24px 1fr;gap:9px;border-top:1px solid #76566a4b;
    padding:11px 0;font-size:12px;line-height:1.5;color:#b9a5ba}
  .log-entry .index {color:#dd9f83;font-variant-numeric:tabular-nums}
  .footer {max-width:1800px;margin:15px auto 0;display:flex;justify-content:space-between;
    color:#917f97;font-size:11px;gap:15px;letter-spacing:.07em}
  .footer span {line-height:1.5}
  .victory {color:#ffd7a6;font-size:13px;font-weight:700}
  .sr-only {position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
  @media(max-width:1250px) {.layout {grid-template-columns:minmax(190px,245px) minmax(380px,1fr)}
    .realm-panel {grid-column:1 / -1;display:grid;grid-template-columns:1fr 1fr;gap:18px}
    .realm-panel .chronicle {grid-column:1 / -1}}
  @media(max-width:800px) {.shell {padding:14px}.layout {display:flex;flex-direction:column}
    .side {display:grid;grid-template-columns:1fr 1fr;gap:15px}
    .side>.divider {display:none}.side .seal {grid-column:1 / -1}
    .atlas {min-height:540px}.realm-panel {display:flex}.topbar {align-items:flex-start;flex-wrap:wrap}
    .topright {justify-content:flex-start}.footer {flex-direction:column}
    .gate .orb {width:49px;height:49px;font-size:25px}.gate {min-width:99px}
    .gate .name {font-size:10px}.citadel {transform:translate(-50%,-50%) scale(.82)}
  }
  @media(max-width:480px) {.brandmark {width:42px;height:42px;font-size:25px}
    h1 {font-size:22px}.sub {font-size:10px}.atlas {min-height:490px}
    .atlas-head {left:15px;right:15px}.coord {display:none}
    .gate {min-width:84px}.gate .name {max-width:86px}.gate .orb {width:43px;height:43px}
    .atlas-bottom {left:15px;right:15px}.side {grid-template-columns:1fr 1fr;padding:15px}
    .crest {width:91px;height:91px}.bird {font-size:47px}.stat-val {font-size:18px}}
  @media(prefers-reduced-motion:reduce) {* {transition:none!important;animation:none!important}}
`;

export class PhoenixFortressElement extends HTMLElement {
  #state = newFortressState();
  #initialized = false;
  #notice = "";

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.addEventListener("click", event => this.#onClick(event));
  }

  connectedCallback() {
    if (this.#initialized) return;
    this.#initialized = true;
    if (this.getAttribute("storage") === "local") {
      try {
        const saved = localStorage.getItem(this.#storageKey());
        if (saved) this.#state = restoreFortressState(JSON.parse(saved));
      } catch { /* Private browsing and blocked storage are supported. */ }
    }
    this.#render();
  }

  #storageKey() {
    return `ll-phoenix-fortress:v1:${this.getAttribute("instance-id") || "default"}`;
  }
  #persist() {
    if (this.getAttribute("storage") !== "local") return;
    try { localStorage.setItem(this.#storageKey(), JSON.stringify(this.#state)); } catch { /* optional */ }
  }
  getSnapshot() { return structuredClone(this.#state); }
  setSnapshot(value) {
    this.#state = restoreFortressState(value);
    this.#persist();
    this.#render();
    this.#emit("progress");
  }
  setRealm(realmId) {
    this.#state = selectRealm(this.#state, realmId);
    this.#persist();
    this.#render();
    this.#emit("realm-change");
  }
  reset() {
    this.#state = newFortressState();
    this.#persist();
    this.#notice = "A new chronicle begins.";
    this.#render();
    this.#emit("reset");
  }
  #emit(kind) {
    this.dispatchEvent(new CustomEvent(`phoenix-fortress:${kind}`, {
      bubbles: true, composed: true,
      detail: {
        source: "interdimensional-phoenix-fortress",
        version: FORTRESS_VERSION,
        instanceId: this.getAttribute("instance-id") || "default",
        state: this.getSnapshot()
      }
    }));
  }
  async #onClick(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "realm") {
      this.setRealm(button.dataset.realm);
    } else if (action === "choice") {
      const result = chooseFortressPath(this.#state, this.#state.activeRealm, button.dataset.choice);
      if (!result.changed) return;
      this.#state = result.state;
      this.#notice = result.awakened ? "The Fortress awakens. All five realms are in harmony." : "Your choice has become part of the chronicle.";
      this.#persist();
      this.#render();
      this.#emit("progress");
      if (result.awakened) this.#emit("complete");
    } else if (action === "reset") {
      if (globalThis.confirm?.("Begin a new Phoenix Fortress journey? This clears this instance's local progress.")) this.reset();
    } else if (action === "copy") {
      try {
        await navigator.clipboard.writeText(JSON.stringify(this.getSnapshot(), null, 2));
        this.#notice = "Your local chronicle was copied.";
      } catch { this.#notice = "Clipboard unavailable. The hosting project can call getSnapshot()."; }
      this.#render();
    }
  }
  #render() {
    const state = this.#state, active = realmFor(state.activeRealm) ?? REALMS[0];
    const completedCount = completionCount(state), awakened = isAwakened(state);
    const chosenId = state.completed[active.id];
    const chosen = active.choices.find(choice => choice.id === chosenId);
    const latest = state.chronicle.slice(-3).reverse();
    const gates = REALMS.map(realm => {
      const done = Boolean(state.completed[realm.id]);
      const [x, y] = positions[realm.id];
      return `<button type="button" class="gate ${state.activeRealm===realm.id?"active":""} ${done?"done":""}"
        data-action="realm" data-realm="${realm.id}" style="--x:${x}%;--y:${y}%;"
        aria-label="Enter ${realm.name}${done?", completed":""}" aria-pressed="${state.activeRealm===realm.id}">
        <span class="orb" aria-hidden="true">${realm.glyph}</span>
        <span class="name">${realm.name}</span><span class="state">${done?"Awakened":"Unexplored"}</span>
      </button>`;
    }).join("");
    const choiceMarkup = chosen
      ? `<div class="complete-message">✧ ${escapeHtml(chosen.result)}</div>`
      : `<div class="choice-list">${active.choices.map(choice => `
          <button type="button" class="choice" data-action="choice" data-choice="${choice.id}">
            <strong>${escapeHtml(choice.title)}</strong><small>${escapeHtml(choice.description)}</small>
          </button>`).join("")}</div>`;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
      <div class="shell"><div class="glow"></div>
        <header class="topbar">
          <div class="brand"><div class="brandmark" aria-hidden="true">✺</div>
            <div><div class="eyebrow">A Lost Legacies Live storyworld</div>
              <h1>Interdimensional Phoenix Fortress</h1>
              <div class="sub">REALMS OF REBIRTH · THE FIRST AWAKENING</div></div></div>
          <div class="topright"><div class="pill"><span class="dot"></span>${awakened?"Citadel awakened":"Journey in progress"}</div>
            <button type="button" data-action="copy" class="tiny-button">Copy chronicle</button>
            <button type="button" data-action="reset" class="tiny-button">New journey</button></div>
        </header>
        <main class="layout">
          <aside class="panel side" aria-label="Traveler status">
            <section class="character"><p class="panel-title">Your awakening</p>
              <div class="crest" aria-hidden="true"><span class="bird">♨</span></div>
              <p class="rank">${awakened?"Keeper of the Five Gates":"Ember Wanderer"}</p>
              <div class="rank-sub">${awakened?"The fortress remembers every choice.":"A story is made one choice at a time."}</div>
            </section>
            <div class="divider"></div>
            <section><p class="panel-title">Fortress resonance</p>
              <div class="stat"><span class="stat-label">Echoes gathered</span><span class="stat-val">${state.echoes}</span></div>
              <div class="stat"><span class="stat-label">Citadel stability</span><span class="stat-val">${state.stability}%</span></div>
              <div class="meter" role="progressbar" aria-label="Citadel stability" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${state.stability}"><span style="width:${state.stability}%"></span></div>
              <p class="mini-note">Your choices strengthen the fortress. Nothing here involves real tokens, payments, or authority.</p>
            </section>
            <div class="divider"></div>
            <section class="seal"><strong>Ouroboros Ward · Story Mode</strong>
              <p>A local chronicle of your journey. Restore, replay, or carry it into another world.</p></section>
          </aside>
          <section class="panel atlas" aria-label="Realm gateway map">
            <div class="atlas-head"><div><div class="map-label">The celestial atlas</div>
              <div class="map-sub">Select a gate to explore its story</div></div>
              <div class="coord">COORD · EPOCH 001</div></div>
            <div class="rings" aria-hidden="true"></div>
            <div class="citadel" aria-hidden="true"><div class="aura"></div><div class="tower left"></div>
              <div class="tower right"></div><div class="keep"></div><div class="spire"></div>
              <div class="door"></div><div class="ground"></div></div>
            ${gates}
            <div class="atlas-bottom"><div><div class="map-label">Gates awakened</div>
              <div style="margin-top:7px">${completedCount} of ${REALMS.length} realms</div></div>
              <div class="progress" aria-hidden="true">${REALMS.map((_,i)=>`<span class="${i<completedCount?"filled":""}"></span>`).join("")}</div></div>
          </section>
          <aside class="panel realm-panel" aria-label="Current realm and choices">
            <section><div class="chapter">Chapter ${active.chapter} · Realm encounter</div>
              <h2 class="realm-name">${active.name}</h2><div class="realm-sub">${active.subtitle}</div></section>
            <div class="divider"></div>
            <section><p class="lore">${active.lore}</p></section>
            <section><p class="panel-title">${chosen?"A path chosen":"Choose your path"}</p>${choiceMarkup}</section>
            <section class="chronicle"><p class="panel-title">The living chronicle</p>
              ${latest.map(entry=>`<div class="log-entry"><span class="index">${String(entry.sequence).padStart(2,"0")}</span>
                <span>${escapeHtml(entry.message)}</span></div>`).join("")}
              ${awakened?'<p class="victory">✦ The five gates are awake. Your story can continue.</p>':""}
            </section>
          </aside>
        </main>
        <footer class="footer"><span>FICTIONAL REALM EXPLORATION · LOCALLY SAVED WHEN ENABLED</span>
          <span>PORTABLE STORY ENGINE · V${FORTRESS_VERSION}.0</span></footer>
        <div aria-live="polite" class="sr-only">${escapeHtml(this.#notice)}</div>
      </div>`;
  }
}

if (!customElements.get("phoenix-fortress")) customElements.define("phoenix-fortress", PhoenixFortressElement);

/** Mount into any existing app without adding global CSS or dependencies. */
export function mountPhoenixFortress(target, { instanceId = "default", storage = "off" } = {}) {
  if (!(target instanceof Element)) throw new TypeError("A host DOM element is required");
  const game = document.createElement("phoenix-fortress");
  game.setAttribute("instance-id", String(instanceId));
  game.setAttribute("storage", storage === "local" ? "local" : "off");
  target.appendChild(game);
  return game;
}
