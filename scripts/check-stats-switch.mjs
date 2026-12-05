/*
 * Build-output check for the stats switch (src/lib/features.mjs). No browser, no server.
 *
 *   npm run build && npm run test:stats-switch
 *
 * Switch off: nothing the site ships may link to /nopas/stats/ or carry the stats API address,
 * and /nopas/stats/ itself is a noindex redirect to /nopas/ so old links still land somewhere.
 * Switch on: the nav and Pants Rush links are back and the stats page carries the production API.
 *
 * Shutdown and restart steps: docs/stats-and-bot-dormancy.md
 */
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { STATS_ENABLED } from "../src/lib/features.mjs";

const DIST = "dist";
const STATS_PAGE = "dist/nopas/stats/index.html";
const SCANNED = /\.(html|json|xml|txt)$/;

async function walk(dir) {
    const entries = await readdir(dir, { withFileTypes: true }).catch(() => null);
    assert.ok(entries, `${dir}/ is missing. Run "npm run build" first.`);
    const nested = await Promise.all(entries.map((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])));
    return nested.flat();
}

const files = (await walk(DIST)).map((f) => f.replaceAll("\\", "/")).filter((f) => SCANNED.test(f));
assert.ok(files.length > 0, "dist/ has no built pages");
const read = (f) => readFile(f, "utf8");
assert.ok(files.includes(STATS_PAGE), `${STATS_PAGE} was not built (the redirect page must exist when stats are off)`);

if (STATS_ENABLED) {
    assert.match(await read("dist/index.html"), /href="\/nopas\/stats\/"/, "nav has no Stats link");
    assert.match(await read("dist/nopas/pants-rush/index.html"), /href="\/nopas\/stats\/#rush"/, "Pants Rush has no stats link");
    assert.match(await read(STATS_PAGE), /data-stats-api="https:\/\/stats\.collapsedstargames\.com"/, "stats page is missing the production API");
} else {
    for (const file of files) {
        if (file === STATS_PAGE) continue;
        const text = await read(file);
        assert.doesNotMatch(text, /href="\/nopas\/stats\//, `${file} links to stats`);
        assert.doesNotMatch(text, /nopas\/stats\//, `${file} mentions the stats URL`);
        assert.doesNotMatch(text, /stats\.collapsedstargames\.com|data-stats-api/, `${file} carries the stats API`);
    }
    const page = await read(STATS_PAGE);
    assert.match(page, /http-equiv="refresh"[^>]*url=\/nopas\//i, "stats page does not redirect to /nopas/");
    assert.match(page, /name="robots"[^>]*noindex/i, "redirect page is indexable");
    assert.doesNotMatch(page, /data-stats-api|stats-panels|stats\.collapsedstargames\.com/, "redirect page still ships stats markup");
}

console.log(`PASS: stats switch ${STATS_ENABLED ? "on" : "off"} (${files.length} built files scanned)`);
