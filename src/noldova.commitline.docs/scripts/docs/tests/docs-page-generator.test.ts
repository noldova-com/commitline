/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, it } from "node:test";

import { DocsPageGenerator } from "../docs-page-generator.ts";

const folders: string[] = [];

const rootWith = (changelog: string): string => {
  const root = mkdtempSync(path.join(tmpdir(), "docs-page-generator-"));
  folders.push(root);
  const pages = path.join(root, "src", "noldova.commitline.docs", "src", "pages");
  mkdirSync(pages, { recursive: true });
  writeFileSync(path.join(pages, "changelog.md"), "# Changelog\n\nWhat each version brings.\n");
  writeFileSync(path.join(pages, "install.md"), "# Install\n\nRun it.\n");
  writeFileSync(path.join(root, "CHANGELOG.md"), changelog);
  return root;
};

const generated = (root: string, file: string): string => readFileSync(path.join(root, DocsPageGenerator.GENERATED_FOLDER, file), "utf8");

describe("DocsPageGenerator", () => {
  afterEach(() => {
    for (const folder of folders.splice(0))
      rmSync(folder, { recursive: true, force: true });
  });

  it("writes the newest version CHANGELOG.md names as released, past Unreleased, as the site's version", async () => {
    const root = rootWith("# Changelog\n\n## Unreleased\n\n- Coming.\n\n## 0.0.2\n\n- Second.\n\n## 0.0.1\n\n- First.\n");

    await new DocsPageGenerator(root).writeReleaseAsync();

    assert.match(generated(root, "release.ts"), /\nexport const releasedVersion = "0\.0\.2";\n$/u);
  });

  it("writes an empty version while CHANGELOG.md names none released", async () => {
    const root = rootWith("# Changelog\n\n## Unreleased\n\n- Coming.\n");

    await new DocsPageGenerator(root).writeReleaseAsync();

    assert.match(generated(root, "release.ts"), /\nexport const releasedVersion = "";\n$/u);
  });

  it("says on Changelog that no version is out yet while CHANGELOG.md names none released, and leaves the other pages as they are", async () => {
    const root = rootWith("# Changelog\n\n## Unreleased\n\n- Coming.\n");

    await new DocsPageGenerator(root).writePagesAsync();

    assert.match(generated(root, "pages.ts"), /"text": "What each version brings\.\\n\\nCommitline's first version isn't out yet\.\\nIts changes will be listed here, newest first\."/u);
    assert.match(generated(root, "pages.ts"), /"text": "Run it\."/u);
  });

  it("leaves Changelog as written once CHANGELOG.md names a release", async () => {
    const root = rootWith("# Changelog\n\n## Unreleased\n\n## 0.0.1\n\n- First.\n");

    await new DocsPageGenerator(root).writePagesAsync();

    assert.match(generated(root, "pages.ts"), /"text": "What each version brings\."/u);
  });
});
