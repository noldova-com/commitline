/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import "@noldova/context.core";

import { ProcessRunner } from "../../../processes/process-runner.ts";
import { Git } from "../../../repository/git.ts";
import { RepositoryFiles } from "../../../repository/repository-files.ts";
import { DependencyPinCheck } from "../../dependency-pin-check.ts";
import { CheckOutput } from "./check-output.fixture.ts";
import type { SampleFolders } from "./sample-folders.fixture.ts";

export class DependencyPinSample {
  public static readonly RUNTIME: string = "@noldova/desktop.runtime";
  public static readonly CONTEXT: string = "@noldova/context.core";
  public static readonly TERMINAL: string = "@noldova/terminal.protocol";
  public static readonly DECLARATION: string = "src/noldova.commitline/module.json";
  public static readonly PART: string = "src/noldova.commitline.runtime/package.json";
  public static readonly WINDOW: string = "src/noldova.commitline.window/package.json";
  public static readonly ANGULAR: string = "@angular/core";

  private noldovaDesktop: unknown = ">=0.0.72 <0.1.0";
  private peers: Readonly<Record<string, string>> = { [DependencyPinSample.RUNTIME]: ">=0.0.72 <0.1.0", [DependencyPinSample.CONTEXT]: ">=0.0.2 <0.1.0", [DependencyPinSample.TERMINAL]: "0.0.62" };
  private shipped: Readonly<Record<string, string>> = {};
  private pins: Readonly<Record<string, string>> = { [DependencyPinSample.RUNTIME]: "0.0.72", [DependencyPinSample.CONTEXT]: "0.0.2", [DependencyPinSample.TERMINAL]: "0.0.62" };
  private locks: Readonly<Record<string, string>> | undefined = undefined;
  private nested: Readonly<Record<string, string>> = {};
  private angular: string | undefined = undefined;

  private static write(root: string, file: string, text: string): void {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  }

  public withNoldovaDesktop(noldovaDesktop: unknown): this {
    this.noldovaDesktop = noldovaDesktop;
    return this;
  }

  public withPeers(peers: Readonly<Record<string, string>>): this {
    this.peers = peers;
    return this;
  }

  public withShipped(shipped: Readonly<Record<string, string>>): this {
    this.shipped = shipped;
    return this;
  }

  public withPins(pins: Readonly<Record<string, string>>): this {
    this.pins = pins;
    return this;
  }

  public withLocks(locks: Readonly<Record<string, string>>): this {
    this.locks = locks;
    return this;
  }

  public withNested(nested: Readonly<Record<string, string>>): this {
    this.nested = nested;
    return this;
  }

  public withAngular(angular: string): this {
    this.angular = angular;
    return this;
  }

  public async runAsync(folders: SampleFolders): Promise<CheckOutput> {
    const root = await this.createAsync(folders);
    return await CheckOutput.runAsync(new DependencyPinCheck(root, new RepositoryFiles(root, new Git(root, new ProcessRunner()))));
  }

  private async createAsync(folders: SampleFolders): Promise<string> {
    const root = folders.create();
    await new Git(root, new ProcessRunner()).readOutputAsync(["init", "--quiet"]);
    const locks = this.locks ?? this.pins;
    DependencyPinSample.write(root, "package.json", JSON.stringify({ name: "@noldova/commitline", version: "0.0.2", private: true, dependencies: this.pins }));
    DependencyPinSample.write(root, "package-lock.json", JSON.stringify({ packages: Object.fromEntries([...Object.entries(locks).map(([name, version]) => [`node_modules/${name}`, { version }]),
      ...Object.entries(this.nested).map(([name, version]) => [`src/node_modules/${name}`, { version }])]) }));
    if (!Object.isUndefined(this.angular)) {
      DependencyPinSample.write(root, "src/package.json", JSON.stringify({ name: "@noldova/commitline.angular", private: true, dependencies: { [DependencyPinSample.ANGULAR]: this.angular } }));
      DependencyPinSample.write(root, DependencyPinSample.WINDOW, JSON.stringify({ name: "@noldova/commitline.window", version: "__VERSION__", peerDependencies: { [DependencyPinSample.ANGULAR]: this.angular } }));
    }
    DependencyPinSample.write(root, ".npmrc", "save-exact=true\n");
    DependencyPinSample.write(root, DependencyPinSample.PART, JSON.stringify({ name: "@noldova/commitline.runtime", version: "__VERSION__", dependencies: this.shipped,
      peerDependencies: this.peers }));
    DependencyPinSample.write(root, DependencyPinSample.DECLARATION, JSON.stringify({ id: "commitline", noldovaDesktop: this.noldovaDesktop }));
    return root;
  }
}
