/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";

import { DocsSiteServer } from "../docs-site-server.ts";

const NGINX_FILE = path.join(import.meta.dirname, "..", "..", "..", "src", "noldova.commitline.docs", "deploy", "nginx", "nginx.conf");
const REDIRECT = /location = (\S+) \{\s*return 308 (\S+)\$is_args\$args;\s*\}/gu;

describe("DocsSiteServer", () => {
  const root = mkdtempSync(path.join(tmpdir(), "docs-site-server-"));
  const server = new DocsSiteServer(root);
  let origin = String();

  before(async () => {
    writeFileSync(path.join(root, "index.html"), "<p>Home</p>");
    origin = await server.startAsync();
  });

  after(async () => {
    await server.stopAsync();
    rmSync(root, { recursive: true, force: true });
  });

  it("answers /release-notes and /release-notes/ with a 308 to /changelog, keeping the query", async () => {
    for (const address of ["/release-notes", "/release-notes/"]) {
      const response = await fetch(`${origin}${address}?from=old`, { redirect: "manual" });

      assert.equal(response.status, 308);
      assert.equal(response.headers.get("Location"), "/changelog?from=old");
    }
  });

  it("serves other paths as before", async () => {
    assert.equal(await (await fetch(`${origin}/`)).text(), "<p>Home</p>");
    assert.equal((await fetch(`${origin}/release-notes-old`)).status, 404);
  });

  it("answers each redirect the image's nginx.conf names, the Changelog's two old addresses", async () => {
    const redirects = [...readFileSync(NGINX_FILE, "utf8").matchAll(REDIRECT)];

    assert.deepEqual(redirects.map(t => t[1]), ["/release-notes", "/release-notes/"]);
    for (const redirect of redirects) {
      const response = await fetch(`${origin}${String(redirect[1])}`, { redirect: "manual" });

      assert.equal(response.headers.get("Location"), redirect[2]);
    }
  });
});
