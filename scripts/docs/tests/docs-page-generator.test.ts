/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { SampleFolders } from "../../checks/tests/fixtures/sample-folders.fixture.ts";
import { DocsPageGenerator } from "../docs-page-generator.ts";
import { DocsRoot } from "./fixtures/docs-root.fixture.ts";

const folders = new SampleFolders("docs-page-generator-");

describe("DocsPageGenerator", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("writes the newest version CHANGELOG.md names as released, past Unreleased, as the site's version", async () => {
    const root = DocsRoot.createIn(folders, "# Changelog\n\n## Unreleased\n\n- Coming.\n\n## 0.0.2\n\n- Second.\n\n## 0.0.1\n\n- First.\n");

    await new DocsPageGenerator(root.path).writeReleaseAsync();

    assert.match(root.generated("release.ts"), /\nexport const releasedVersion = "0\.0\.2";\n$/u);
  });

  it("writes an empty version while CHANGELOG.md names none released", async () => {
    const root = DocsRoot.createIn(folders, "# Changelog\n\n## Unreleased\n\n- Coming.\n");

    await new DocsPageGenerator(root.path).writeReleaseAsync();

    assert.match(root.generated("release.ts"), /\nexport const releasedVersion = "";\n$/u);
  });

  it("says on Changelog that no version is out yet while CHANGELOG.md names none released, and leaves the other pages as they are", async () => {
    const root = DocsRoot.createIn(folders, "# Changelog\n\n## Unreleased\n\n- Coming.\n");

    await new DocsPageGenerator(root.path).writePagesAsync();

    assert.match(root.generated("pages.ts"), /"text": "What each version brings\.\\n\\nCommitline's first version isn't out yet\.\\nIts changes will be listed here, newest first\."/u);
    assert.match(root.generated("pages.ts"), /"text": "Run it\."/u);
  });

  it("leaves Changelog as written once CHANGELOG.md names a release", async () => {
    const root = DocsRoot.createIn(folders, "# Changelog\n\n## Unreleased\n\n## 0.0.1\n\n- First.\n");

    await new DocsPageGenerator(root.path).writePagesAsync();

    assert.match(root.generated("pages.ts"), /"text": "What each version brings\."/u);
  });

  it("links a page, a section of another page and a section of the page itself at the site's address, and leaves every other link as written", async () => {
    const root = DocsRoot.createIn(folders, "# Changelog\n", {
      accounts: "# Accounts\n\n[a](install.md) [b](install.md#linux) [c](home.md) [d](#several-accounts) [e](https://example.com/#x) [f]()\n",
      home: "# Commitline\n\n[g](#start) [h](accounts.md#several-accounts)\n"
    });

    await new DocsPageGenerator(root.path).writePagesAsync();

    const site = "https://commitline.noldova.dev/";
    assert.ok(root.generated("pages.ts").includes(`"[a](${site}install) [b](${site}install#linux) [c](${site}) [d](${site}accounts#several-accounts) [e](https://example.com/#x) [f]()"`));
    assert.ok(root.generated("pages.ts").includes(`"[g](${site}#start) [h](${site}accounts#several-accounts)"`));
  });
});
