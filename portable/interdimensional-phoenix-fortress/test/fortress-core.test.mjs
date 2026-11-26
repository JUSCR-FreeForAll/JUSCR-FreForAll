import test from "node:test";
import assert from "node:assert/strict";
import {
  REALMS, newFortressState, chooseFortressPath, restoreFortressState,
  selectRealm, completionCount, isAwakened
} from "../dist/fortress-core.js";

test("five distinct, playable realms each include valid choices", () => {
  assert.equal(REALMS.length, 5);
  assert.equal(new Set(REALMS.map(realm => realm.id)).size, 5);
  for (const realm of REALMS) assert.ok(realm.choices.length >= 2);
});

test("every realm can be completed once and emits a deterministic chronicle", () => {
  let state = newFortressState();
  for (const realm of REALMS) {
    const result = chooseFortressPath(state, realm.id, realm.choices[0].id);
    assert.equal(result.changed, true);
    state = result.state;
    assert.equal(chooseFortressPath(state, realm.id, realm.choices[1].id).changed, false);
  }
  assert.equal(completionCount(state), 5);
  assert.equal(isAwakened(state), true);
  assert.equal(state.chronicle.at(-1).realm, "citadel");
  assert.ok(state.echoes > 0);
});

test("invalid realm and path are rejected without mutation", () => {
  const state = newFortressState();
  assert.throws(() => selectRealm(state, "not-a-realm"), RangeError);
  assert.throws(() => chooseFortressPath(state, "ember", "not-a-choice"), RangeError);
  assert.deepEqual(state, newFortressState());
});

test("restoration recomputes rewards and refuses fabricated completion and totals", () => {
  const state = restoreFortressState({
    version: 1, activeRealm: "mirror", echoes: 999999, stability: 999,
    completed: { ember: "ignite", void: "fake", unknown: "forge" },
    chronicle: [{ sequence: 1, realm: "ember", message: "Safe chronicle" }]
  });
  assert.equal(state.echoes, 14);
  assert.equal(state.stability, 49);
  assert.equal(completionCount(state), 1);
  assert.equal(state.activeRealm, "mirror");
});

test("new game and future-version payloads start safely", () => {
  assert.equal(restoreFortressState({ version: 100 }).echoes, 0);
  assert.equal(completionCount(newFortressState()), 0);
});
