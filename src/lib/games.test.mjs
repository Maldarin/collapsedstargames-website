import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { GAMES, SPOTLIGHT_ID, spotlightGame, gridGames, EXTRAS, COMING_SOON } from "./games.mjs";

const allStrings = () => {
  const out = [];
  const walk = (v) => {
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk([GAMES, EXTRAS, COMING_SOON]);
  return out;
};

// Invariants only: re-spotlighting a game or clearing a NEW badge is a data edit in games.mjs, not a test edit.
test("old anchors keep resolving: match, survivors and bowling still exist", () => {
  const ids = GAMES.map((g) => g.id);
  for (const id of ["match", "survivors", "bowling"]) assert.ok(ids.includes(id), id);
});

test("ids and hrefs are unique", () => {
  assert.equal(new Set(GAMES.map((g) => g.id)).size, GAMES.length);
  assert.equal(new Set(GAMES.map((g) => g.href)).size, GAMES.length);
});

test("every href points at a page that exists", () => {
  for (const g of GAMES) {
    assert.match(g.href, /^\/nopas\//, g.id);
    const path = g.href.split("#")[0].replace(/^\//, "");
    assert.ok(existsSync(join("src/pages", path, "index.astro")), `${g.id}: no page for ${g.href}`);
    if (g.href.includes("#")) assert.equal(g.href.split("#")[1], g.id, `${g.id}: anchor should be the game id`);
  }
});

test("the spotlight is exactly one existing game and the grid is everything else, in order", () => {
  assert.equal(GAMES.filter((g) => g.id === SPOTLIGHT_ID).length, 1);
  assert.equal(spotlightGame().id, SPOTLIGHT_ID);
  assert.deepEqual(gridGames().map((g) => g.id), GAMES.map((g) => g.id).filter((id) => id !== SPOTLIGHT_ID));
});

test("every game has the full shape", () => {
  for (const g of GAMES) {
    for (const k of ["id", "name", "href", "tag", "blurb", "color", "status", "navLabel"]) {
      assert.equal(typeof g[k], "string", `${g.id}.${k}`);
      assert.ok(g[k].length > 0, `${g.id}.${k}`);
    }
    assert.equal(typeof g.isNew, "boolean");
    assert.equal(g.status, "Open Beta");
    assert.match(g.color, /^#[0-9a-f]{6}$/i);
  }
  assert.equal(GAMES.find((g) => g.id === "match").navLabel, "Invasion");
});

test("COMING_SOON line", () => {
  assert.equal(COMING_SOON.line, "Pants Factory Manager is coming soon. Build pants. Build an empire!");
});

test("EXTRAS are Arcade and AFK Lounge", () => {
  assert.deepEqual(EXTRAS.map((e) => e.name), ["Arcade", "AFK Lounge"]);
});

test("no copy names a game count", () => {
  for (const s of allStrings()) assert.doesNotMatch(s, /\b(three|five|3|5) (ways|modes|games)\b|all three/i, s);
});

test("no banned phrases", () => {
  for (const s of allStrings()) {
    assert.doesNotMatch(s, /player battle|stakes|\/sec|friday|weekly|badge|shrinkinator|ballooninator|next map/i, s);
    assert.doesNotMatch(s, /\bSAM\b|\bPFM\b|NMPA_/, s);
  }
});
