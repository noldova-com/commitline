/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { DocumentCheck } from "../document-check.ts";
import { CheckRepositories } from "./fixtures/check-repositories.fixture.ts";

const ATTRIBUTES = "* text=auto eol=lf\n";
const PAGE = "src/noldova.commitline.docs/src/pages/history.md";
const SHOT = "src/noldova.commitline.docs/public/screenshots/history-graph.png";
const DARK = "src/noldova.commitline.docs/public/screenshots/history-graph-dark.png";

const repositories = new CheckRepositories({ ".gitattributes": ATTRIBUTES }, t => new DocumentCheck(t.root, t.files));

describe("DocumentCheck", () => {
  afterEach(async () => {
    await repositories.removeAllAsync();
  });

  it("finds a docs page's screenshot, linked from the site's root, in the docs site's public folder", async () => {
    const { passed, lines } = await repositories.runAsync({ [PAGE]: "# Git\n\n![A graph](/screenshots/history-graph.png)\n", [SHOT]: "png\n", [DARK]: "png\n" });

    assert.deepEqual(lines, ["Checked 4 files and the links of 1 Markdown documents."]);
    assert.equal(passed, true);
  });

  it("refuses a docs page's link to a screenshot the docs site's public folder lacks, at its line", async () => {
    const { passed, lines } = await repositories.runAsync({ [PAGE]: "# Git\n\n![A graph](/screenshots/gone.png)\n", [SHOT]: "png\n" });

    assert.deepEqual(lines, [
      `${PAGE}:3: the link "/screenshots/gone.png" points to a missing file.`,
      "Checked 3 files and the links of 1 Markdown documents."
    ]);
    assert.equal(passed, false);
  });

  it("resolves a root link outside the docs pages from the repository's root, never the docs site's public folder", async () => {
    const { passed, lines } = await repositories.runAsync({ "README.md": "# Commitline\n\n![A graph](/screenshots/history-graph.png)\nSee [the screenshot](/src/noldova.commitline.docs/public/screenshots/history-graph.png).\n", [SHOT]: "png\n" });

    assert.deepEqual(lines, [
      "README.md:3: the link \"/screenshots/history-graph.png\" points to a missing file.",
      "Checked 3 files and the links of 1 Markdown documents."
    ]);
    assert.equal(passed, false);
  });

  it("refuses a docs page's screenshot without its dark twin in the docs site's public folder, at its line", async () => {
    const { passed, lines } = await repositories.runAsync({ [PAGE]: "# History\n\n![A graph](/screenshots/history-graph.png)\n", [SHOT]: "png\n" });

    assert.deepEqual(lines, [
      `${PAGE}:3: the link "/screenshots/history-graph.png" has no dark twin, "/screenshots/history-graph-dark.png".`,
      "Checked 3 files and the links of 1 Markdown documents."
    ]);
    assert.equal(passed, false);
  });

  it("asks no twin of a dark screenshot, a picture that isn't a PNG, or a PNG outside the screenshots", async () => {
    const files = { [DARK]: "png\n", "src/noldova.commitline.docs/public/brand/mark.svg": "svg\n", "src/noldova.commitline.docs/public/assets/mark.png": "png\n" };
    const { passed, lines } = await repositories.runAsync({ [PAGE]: "# History\n\n![Dark](/screenshots/history-graph-dark.png)\n![Mark](/brand/mark.svg)\n![Mark](/assets/mark.png)\n", ...files });

    assert.deepEqual(lines, ["Checked 5 files and the links of 1 Markdown documents."]);
    assert.equal(passed, true);
  });
});
