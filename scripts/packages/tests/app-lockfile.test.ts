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
import { LockfileSample } from "./fixtures/lockfile-sample.fixture.ts";

const folders = new SampleFolders("app-lockfile-");

const OWN = LockfileSample.OWN;
const OWN_LOCATION = `node_modules/${OWN}`;
const lockedPackages = LockfileSample.LOCKED_PACKAGES;

describe("AppLockfile", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("leaves nothing unlocked after an install of exactly what the app's lockfile locks", async () => {
    assert.equal(await new LockfileSample(folders).findUnlockedAsync(), "");
  });

  it("finds a package the app's lockfile doesn't hold", async () => {
    assert.equal(await new LockfileSample(folders).withInstalled({ ...lockedPackages, "node_modules/c": LockfileSample.entry("c") }).findUnlockedAsync(), "node_modules/c");
  });

  it("finds a package installed at another version than the app's lockfile's", async () => {
    assert.equal(await new LockfileSample(folders).withInstalled({ ...lockedPackages, "node_modules/a": { ...LockfileSample.entry("a"), version: "1.0.1" } }).findUnlockedAsync(), "node_modules/a");
  });

  it("finds a package of the same version and integrity installed from another source than the app's lockfile's", async () => {
    assert.equal(await new LockfileSample(folders).withInstalled({ ...lockedPackages, "node_modules/a": { ...LockfileSample.entry("a"), resolved: "git+https://example.com/a.git#0123456" } }).findUnlockedAsync(),
      "node_modules/a");
  });

  it("finds a package installed with another integrity than the app's lockfile's", async () => {
    assert.equal(await new LockfileSample(folders).withInstalled({ ...lockedPackages, "node_modules/b": LockfileSample.entry("b", "1.0.0", "sha512-other") }).findUnlockedAsync(), "node_modules/b");
  });

  it("doesn't compare a Commitline package's archive entry, whose checksum the lockfile leaves out, but compares the packages installed inside it", async () => {
    const own = LockfileSample.ownEntry({ a: "1.0.0" });
    const nested = `${OWN_LOCATION}/node_modules/c`;

    assert.equal(await new LockfileSample(folders)
      .withLocked({ ...lockedPackages, [OWN_LOCATION]: own })
      .withInstalled({ ...lockedPackages, [OWN_LOCATION]: { ...own, integrity: "sha512-built" }, [nested]: LockfileSample.entry("c") })
      .withArchives({ [OWN_LOCATION]: { name: OWN, version: "0.0.1", dependencies: { a: "1.0.0" } } })
      .findUnlockedAsync(), nested);
  });

  it("compares a package whose name only starts with a Commitline package's", async () => {
    assert.equal(await new LockfileSample(folders).withInstalled({ ...lockedPackages, [`${OWN_LOCATION}-other`]: LockfileSample.entry("other") }).findUnlockedAsync(), `${OWN_LOCATION}-other`);
  });

  it("finds a Commitline package whose archive depends on a package its lockfile entry doesn't", async () => {
    const own = LockfileSample.ownEntry({ a: "1.0.0" });

    assert.equal(await new LockfileSample(folders)
      .withLocked({ ...lockedPackages, [OWN_LOCATION]: own })
      .withInstalled({ ...lockedPackages, [OWN_LOCATION]: own })
      .withArchives({ [OWN_LOCATION]: { name: OWN, version: "0.0.1", dependencies: { a: "1.0.0", c: "1.0.0" } } })
      .findUnlockedAsync(), OWN_LOCATION);
  });

  it("finds a Commitline package whose archive takes a peer at another range than its lockfile entry's", async () => {
    const own = { ...LockfileSample.ownEntry({ a: "1.0.0" }), peerDependencies: { b: ">=1.0.0 <2.0.0" } };

    assert.equal(await new LockfileSample(folders)
      .withLocked({ ...lockedPackages, [OWN_LOCATION]: own })
      .withInstalled({ ...lockedPackages, [OWN_LOCATION]: own })
      .withArchives({ [OWN_LOCATION]: { name: OWN, version: "0.0.1", dependencies: { a: "1.0.0" }, peerDependencies: { b: ">=1.0.0 <3.0.0" } } })
      .findUnlockedAsync(), OWN_LOCATION);
  });

  it("finds a Commitline package the app's lockfile locks but the install didn't put in place", async () => {
    assert.equal(await new LockfileSample(folders).withLocked({ ...lockedPackages, [OWN_LOCATION]: LockfileSample.ownEntry({ a: "1.0.0" }) }).findUnlockedAsync(), OWN_LOCATION);
  });

  it("finds, once, a lockfile entry that still resolves to the archive of a package this checkout no longer has", async () => {
    const removed = "@noldova/commitline.removed";
    const location = `node_modules/${removed}`;

    assert.equal(await new LockfileSample(folders)
      .withLocked({ ...lockedPackages, [location]: LockfileSample.ownEntry({}, removed) })
      .withInstalled({ ...lockedPackages, [location]: { ...LockfileSample.ownEntry({}, removed), integrity: "sha512-built" } })
      .findUnlockedAsync(), location);
  });
});
