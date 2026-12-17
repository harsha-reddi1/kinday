import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const contentPath = path.resolve(import.meta.dirname, "../lib/content.ts");
const illustrationsPath = path.resolve(import.meta.dirname, "../components/Illustrations.tsx");

const contentSrc = fs.readFileSync(contentPath, "utf8");
const illustrationsSrc = fs.readFileSync(illustrationsPath, "utf8");
const cardsBlock = contentSrc.split("export const AUDIO_CARDS")[1].split("export const TELUGU_NUMBERS")[0];

test("All 58 audio cards have unique IDs and valid Telugu labels", () => {
  const idMatches = [...cardsBlock.matchAll(/\{\s*id:\s*"([^"]+)",\s*teluguLabel:\s*"([^"]+)"/g)];
  assert.equal(idMatches.length, 58, `Expected 58 cards, found ${idMatches.length}`);

  const ids = idMatches.map((m) => m[1]);
  const uniqueIds = new Set(ids);
  assert.equal(uniqueIds.size, ids.length, "Duplicate card IDs detected");

  for (const [, id, teluguLabel] of idMatches) {
    assert.ok(id.length > 0, "Empty card id");
    assert.ok(/[\u0C00-\u0C7F]/.test(teluguLabel), `Card ${id} missing Telugu script`);
  }
});

test("Every card ID has artwork coverage in Illustrations.tsx", () => {
  const idMatches = [...cardsBlock.matchAll(/\{\s*id:\s*"([^"]+)",\s*teluguLabel:/g)].map((m) => m[1]);
  for (const id of idMatches) {
    assert.ok(
      illustrationsSrc.includes(`"${id}"`) || illustrationsSrc.includes(`${id}:`),
      `Card id "${id}" is missing explicit artwork/badge handling in Illustrations.tsx`
    );
  }
});

test("Telugu numbers 1 through 10 are complete", () => {
  for (let n = 1; n <= 10; n++) {
    assert.ok(contentSrc.includes(`num: ${n},`), `Missing Telugu number ${n}`);
  }
});
