/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import "@noldova/context.core";

import { DependencyPinSample } from "./fixtures/dependency-pin-sample.fixture.ts";
import { SampleFolders } from "./fixtures/sample-folders.fixture.ts";

const folders = new SampleFolders("dependency-pins-");

const { RUNTIME, CONTEXT, TERMINAL, DECLARATION, PART, WINDOW, ANGULAR } = DependencyPinSample;
const KIT = "@noldova/ui.components.angular";

describe("DependencyPinCheck", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("passes a module whose noldovaDesktop runs to the next minor, whose Noldova Desktop peers take it and whose ranges include the root's pins", async () => {
    const { passed, text } = await new DependencyPinSample().runAsync(folders);

    assert.equal(passed, true, text);
    assert.match(text, /3 shipped versions against their pins and locks, the npm configuration of 1 lockfiles and the Noldova Desktop range of 1 module declarations\./);
  });

  it("passes a noldovaDesktop from 1.0 that runs to the next major", async () => {
    const { passed, text } = await new DependencyPinSample().withNoldovaDesktop(">=1.2.0 <2.0.0").withPeers({ [RUNTIME]: ">=1.2.0 <2.0.0" }).withPins({ [RUNTIME]: "1.2.5" }).runAsync(folders);

    assert.equal(passed, true, text);
  });

  for (const noldovaDesktop of [undefined, 72, ">=0.0.72 <0.2.0", ">=1.2.0 <1.3.0", "^0.0.72", ">=0.0.72", ">=0.1.0 <0.1.0", ">=0.0.72 <0.1.0 "])
    it(`fails a noldovaDesktop of ${Object.isUndefined(noldovaDesktop) ? "nothing" : JSON.stringify(noldovaDesktop)}, which isn't the one range a module writes`, async () => {
      const { passed, text } = await new DependencyPinSample().withNoldovaDesktop(noldovaDesktop).withPeers({ [RUNTIME]: "0.0.72" }).runAsync(folders);

      assert.equal(passed, false);
      assert.match(text, new RegExp(`^${DECLARATION}: noldovaDesktop is ${Object.isUndefined(noldovaDesktop) ? "missing" : ""}`, "m"));
      assert.doesNotMatch(text, /a peer on Noldova Desktop's packages takes/);
    });

  it("fails a peer on Noldova Desktop's packages at an exact version rather than noldovaDesktop", async () => {
    const { passed, text } = await new DependencyPinSample().withPeers({ [RUNTIME]: "0.0.72", [CONTEXT]: ">=0.0.2 <0.1.0" }).runAsync(folders);

    assert.equal(passed, false);
    assert.equal(text.split("\n").filter(t => t.startsWith(PART)).join("\n"),
      `${PART}: peerDependencies ${RUNTIME} is "0.0.72"; a peer on Noldova Desktop's packages takes ${DECLARATION}'s noldovaDesktop, ">=0.0.72 <0.1.0".`);
  });

  it("fails a range on a peer outside Noldova Desktop's, context's and the kit's packages, and on a dependency", async () => {
    const { passed, text } = await new DependencyPinSample().withPeers({ [RUNTIME]: ">=0.0.72 <0.1.0", [TERMINAL]: ">=0.0.62 <0.1.0" }).withPins({ [RUNTIME]: "0.0.72", [CONTEXT]: ">=0.0.2 <0.1.0" }).runAsync(folders);

    assert.equal(passed, false);
    assert.match(text, new RegExp(`^${PART}: peerDependencies ${TERMINAL} is ">=0.0.62 <0.1.0", which is not an exact version`, "m"));
    assert.match(text, new RegExp(`^package.json: dependencies ${CONTEXT} is ">=0.0.2 <0.1.0", which is not an exact version`, "m"));
  });

  it("fails a peer on a shared package at another range form", async () => {
    const { passed, text } = await new DependencyPinSample().withPeers({ [RUNTIME]: ">=0.0.72 <0.1.0", [CONTEXT]: "^0.0.2" }).runAsync(folders);

    assert.equal(passed, false);
    assert.match(text, new RegExp(`^${PART}: peerDependencies ${CONTEXT} is "\\^0.0.2", which is not a range of the form >=<lowest> <first refused>`, "m"));
  });

  it("fails a shared package among a Commitline package's dependencies, naming a range for context's and the kit's and the module's noldovaDesktop range for Noldova Desktop's", async () => {
    const { passed, text } = await new DependencyPinSample().withShipped({ [CONTEXT]: "0.0.2", [RUNTIME]: "0.0.72" }).runAsync(folders);

    assert.equal(passed, false);
    const lines = text.split("\n").filter(t => t.startsWith(`${PART}: dependencies`));
    assert.deepEqual(lines, [
      `${PART}: dependencies ${CONTEXT} is a package Noldova Desktop shares with every module; it goes in peerDependencies as a range of the form `
        + ">=<lowest> <first refused>, from a tested version to the next minor below 1.0, or the next major from 1.0, since Noldova Desktop's build refuses an app "
        + "whose module brings its own copy.",
      `${PART}: dependencies ${RUNTIME} is a package Noldova Desktop shares with every module; it goes in peerDependencies at the module's noldovaDesktop range, `
        + "since Noldova Desktop's build refuses an app whose module brings its own copy."
    ]);
  });

  for (const [shared, pin] of [[CONTEXT, "0.0.2"], [KIT, "0.0.97"]] as const)
    it(`fails an exact peer on ${shared}, which takes a range so a release of its own reaches Commitline with one pin change`, async () => {
      const { passed, text } = await new DependencyPinSample().withPeers({ [RUNTIME]: ">=0.0.72 <0.1.0", [shared]: pin })
        .withPins({ [RUNTIME]: "0.0.72", [CONTEXT]: "0.0.2", [TERMINAL]: "0.0.62", [KIT]: "0.0.97" }).runAsync(folders);

      assert.equal(passed, false);
      assert.equal(text.split("\n").filter(t => t.startsWith(PART)).join("\n"),
        `${PART}: peerDependencies ${shared} is "${pin}", which is not a range of the form >=<lowest> <first refused> that ends at the next minor below 1.0, `
        + "or the next major from 1.0; a peer on context's or the kit's packages takes one, from the version it builds against, such as >=0.1.2 <0.2.0 "
        + "or >=1.2.3 <2.0.0, so their release inside it reaches Commitline with one pin change.");
    });

  for (const range of [">=0.0.2 <0.0.3", ">=0.0.1 <9.0.0", ">=1.2.3 <1.3.0"])
    it(`fails a peer range of ${range} on a shared package, which doesn't end at the next minor below 1.0 or the next major from 1.0`, async () => {
      const { passed, text } = await new DependencyPinSample().withPeers({ [RUNTIME]: ">=0.0.72 <0.1.0", [CONTEXT]: range }).runAsync(folders);

      assert.equal(passed, false);
      assert.match(text, new RegExp(`^${PART}: peerDependencies ${CONTEXT} is "${range}", which is not a range of the form`, "m"));
    });

  it("passes a peer range on a shared package from below the root's pin, which a pin move inside the range leaves as it is", async () => {
    const { passed, text } = await new DependencyPinSample().withPeers({ [RUNTIME]: ">=0.0.72 <0.1.0", [CONTEXT]: ">=0.0.1 <0.1.0" }).runAsync(folders);

    assert.equal(passed, true, text);
  });

  it("fails a peer range on context's or the kit's packages that starts more than one version below the root's pin", async () => {
    const pins = { [RUNTIME]: "0.0.72", [CONTEXT]: "0.0.7", [TERMINAL]: "0.0.62" };

    const { passed, text } = await new DependencyPinSample().withPins(pins).runAsync(folders);

    assert.equal(passed, false);
    assert.match(text, new RegExp(`^${PART}: peerDependencies ${CONTEXT} is ">=0.0.2 <0.1.0", but the root package.json pins "0.0.7"; a peer on context's or the kit's packages starts from the version`, "m"));
  });

  for (const lowest of ["0.0.6", "0.0.7"])
    it(`passes a peer range on context's or the kit's packages from ${lowest} with the root's pin at 0.0.7`, async () => {
      const { passed, text } = await new DependencyPinSample().withPins({ [RUNTIME]: "0.0.72", [CONTEXT]: "0.0.7", [TERMINAL]: "0.0.62" })
        .withPeers({ [RUNTIME]: ">=0.0.72 <0.1.0", [CONTEXT]: `>=${lowest} <0.1.0`, [TERMINAL]: "0.0.62" }).runAsync(folders);

      assert.equal(passed, true, text);
    });

  it("leaves a peer on Noldova Desktop's packages to noldovaDesktop however far below the root's pin it starts", async () => {
    const { passed, text } = await new DependencyPinSample().withNoldovaDesktop(">=0.0.2 <0.1.0").withPins({ [RUNTIME]: "0.0.72", [CONTEXT]: "0.0.2", [TERMINAL]: "0.0.62" })
      .withPeers({ [RUNTIME]: ">=0.0.2 <0.1.0", [CONTEXT]: ">=0.0.2 <0.1.0", [TERMINAL]: "0.0.62" }).runAsync(folders);

    assert.equal(passed, true, text);
  });

  it("fails a range that leaves out the version the root pins", async () => {
    const { passed, text } = await new DependencyPinSample().withPins({ [RUNTIME]: "0.0.72", [CONTEXT]: "0.1.0", [TERMINAL]: "0.0.62" }).runAsync(folders);

    assert.equal(passed, false);
    assert.match(text, new RegExp(`^${PART}: peerDependencies ${CONTEXT} is ">=0.0.2 <0.1.0", but the root package.json pins "0.1.0", outside it`, "m"));
  });

  it("fails a range whose package the root doesn't pin", async () => {
    const { passed, text } = await new DependencyPinSample().withPins({ [RUNTIME]: "0.0.72", [TERMINAL]: "0.0.62" }).runAsync(folders);

    assert.equal(passed, false);
    assert.match(text, new RegExp(`^${PART}: peerDependencies ${CONTEXT} is ">=0.0.2 <0.1.0", but the root package.json pins nothing`, "m"));
  });

  it("holds the root lockfile to the root's pin, not to the range around it", async () => {
    const { passed, text } = await new DependencyPinSample().withLocks({ [RUNTIME]: "0.0.73", [CONTEXT]: "0.0.2", [TERMINAL]: "0.0.62" }).runAsync(folders);

    assert.equal(passed, false);
    assert.match(text, new RegExp(`^${PART}: peerDependencies ${RUNTIME} is ">=0.0.72 <0.1.0", but the root package-lock.json locks version 0.0.73 of it`, "m"));
  });

  it("holds an Angular package's peers to src/'s pins and to the copy the root lockfile hoists", async () => {
    const { passed, text } = await new DependencyPinSample().withAngular("22.2.6").withLocks({ [RUNTIME]: "0.0.72", [CONTEXT]: "0.0.2", [TERMINAL]: "0.0.62", [ANGULAR]: "22.2.6" }).runAsync(folders);

    assert.equal(text.split("\n").filter(t => t.startsWith(WINDOW)).join("\n"), "");
    assert.equal(passed, true);
  });

  it("holds an Angular package's peers to the copy the root lockfile nests under src/ before the hoisted one", async () => {
    const { passed, text } = await new DependencyPinSample().withAngular("22.2.6").withLocks({ [RUNTIME]: "0.0.72", [CONTEXT]: "0.0.2", [TERMINAL]: "0.0.62", [ANGULAR]: "22.2.6" }).withNested({ [ANGULAR]: "22.2.5" }).runAsync(folders);

    assert.equal(passed, false);
    assert.match(text, new RegExp(`^${WINDOW}: peerDependencies ${ANGULAR} is "22.2.6", but the root package-lock.json locks version 22.2.5 of it`, "m"));
  });

  it("fails an Angular package's peer that the root lockfile doesn't lock", async () => {
    const { passed, text } = await new DependencyPinSample().withAngular("22.2.6").runAsync(folders);

    assert.equal(passed, false);
    assert.match(text, new RegExp(`^${WINDOW}: peerDependencies ${ANGULAR} is "22.2.6", but the root package-lock.json locks no version of it`, "m"));
  });
});
