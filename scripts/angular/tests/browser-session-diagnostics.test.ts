/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import "@noldova/context.core";

import { BrowserSessionDiagnostics } from "../browser-session-diagnostics.ts";
import { FakePage } from "./fixtures/fake-page.fixture.ts";
import { FakePageMessage } from "./fixtures/fake-page-message.fixture.ts";
import { FakePageProvider } from "./fixtures/fake-page-provider.fixture.ts";
import { FakePageRequest } from "./fixtures/fake-page-request.fixture.ts";
import { FakeSessionRun } from "./fixtures/fake-session-run.fixture.ts";
import { SessionBrowser } from "./fixtures/session-browser.fixture.ts";
import { SessionProject } from "./fixtures/session-project.fixture.ts";
import { SessionRun } from "./fixtures/session-run.fixture.ts";
import { SessionRunContext } from "./fixtures/session-run-context.fixture.ts";

describe("BrowserSessionDiagnostics", () => {
  it("logs, for a session that connects but never becomes ready, how far its page got, what it still loads, what failed and what it printed, stops listening to the page, and passes the timeout on", async () => {
    const fake = new FakeSessionRun();
    new BrowserSessionDiagnostics().configureVitest(fake.context);
    const provider = new FakePageProvider(new Map([["earlier", new FakePage()]]));
    const opening = fake.sessions.createSession("s1", new SessionProject(new SessionBrowser(provider)));
    const opened = new FakePage();
    provider.pages?.set("s1", opened);
    const finished = new FakePageRequest("http://127.0.0.1:63315/finished.js");
    opened.emit("domcontentloaded");
    opened.emit("request", new FakePageRequest("http://127.0.0.1:63315/stuck.js"));
    opened.emit("request", finished);
    opened.emit("requestfinished", finished);
    opened.emit("requestfailed", new FakePageRequest("http://127.0.0.1:63315/failed.js", "net::ERR_CONNECTION_RESET"));
    opened.emit("requestfailed", new FakePageRequest("http://127.0.0.1:63315/unexplained.js"));
    opened.emit("console", new FakePageMessage("error", "boom"));
    opened.emit("pageerror", new Error("not defined"));
    fake.sessions.getSession("s1")?.connected();
    const error = FakeSessionRun.timeout("s1");
    fake.answer("s1", error);

    await assert.rejects(opening, error);
    assert.deepEqual(FakeSessionRun.timeless(fake.logged[0]), [
      "Browser session s1 did not become ready: page at N ms, domcontentloaded at N ms, load not reached, connected at N ms, ready not reached.",
      "  Still loading: http://127.0.0.1:63315/stuck.js",
      "  Request failed: http://127.0.0.1:63315/failed.js (net::ERR_CONNECTION_RESET)",
      "  Request failed: http://127.0.0.1:63315/unexplained.js (no reason given)",
      "  Console error: boom",
      "  Page error: not defined"
    ]);
    assert.deepEqual([fake.logged.length, fake.calls, [...provider.pages?.keys() ?? []], opened.listening()], [1, ["s1 connected"], ["earlier", "s1"], 0]);
  });

  it("logs nothing for a session that connects and becomes ready, passes both on, and stops listening to its page once it is ready", async () => {
    const fake = new FakeSessionRun();
    new BrowserSessionDiagnostics().configureVitest(fake.context);
    const provider = new FakePageProvider(new Map());
    const opening = fake.sessions.createSession("s1", new SessionProject(new SessionBrowser(provider)));
    const opened = new FakePage();
    provider.pages?.set("s1", opened);
    const watching = opened.listening();
    fake.sessions.getSession("s1")?.ready();
    fake.sessions.getSession("s1")?.connected();
    const settled = opened.listening();
    fake.answer("s1");

    await opening;
    assert.deepEqual([fake.logged, fake.calls, watching, settled], [[], ["s1 ready", "s1 connected"], 7, 0]);
  });

  it("keeps the last 40 things a page printed and names the first 40 requests it still loads, with a count of the rest", async () => {
    const fake = new FakeSessionRun();
    new BrowserSessionDiagnostics().configureVitest(fake.context);
    const provider = new FakePageProvider(new Map());
    const opening = fake.sessions.createSession("s1", new SessionProject(new SessionBrowser(provider)));
    const opened = new FakePage();
    provider.pages?.set("s1", opened);
    for (let index = 0; index < 45; index++) {
      opened.emit("request", new FakePageRequest(`/${index}.js`));
      opened.emit("console", new FakePageMessage("log", String(index)));
    }
    fake.answer("s1", FakeSessionRun.timeout("s1"));

    await assert.rejects(opening);
    const lines = FakeSessionRun.timeless(fake.logged[0]);
    assert.deepEqual([lines.length, lines[1], lines[40], lines[41], lines[42], lines.at(-1)],
      [82, "  Still loading: /0.js", "  Still loading: /39.js", "  And 5 more still loading.", "  Console log: 5", "  Console log: 44"]);
  });

  it("follows every session through the one map of pages it puts in place, and leaves a page it does not expect alone", async () => {
    const fake = new FakeSessionRun();
    new BrowserSessionDiagnostics().configureVitest(fake.context);
    const provider = new FakePageProvider(new Map());
    const first = fake.sessions.createSession("s1", new SessionProject(new SessionBrowser(provider)));
    const pages = provider.pages;
    const second = fake.sessions.createSession("s2", new SessionProject(new SessionBrowser(provider)));
    const opened = new FakePage();
    provider.pages?.set("unexpected", new FakePage());
    provider.pages?.set("s2", opened);
    opened.emit("load");
    fake.answer("s1", FakeSessionRun.timeout("s1"));
    fake.answer("s2", FakeSessionRun.timeout("s2"));

    await Promise.allSettled([first, second]);
    assert.deepEqual([provider.pages === pages, FakeSessionRun.timeless(fake.logged.join("\n"))], [true, [
      "Browser session s1 did not connect: page not reached, domcontentloaded not reached, load not reached, connected not reached, ready not reached.",
      "Browser session s2 did not connect: page at N ms, domcontentloaded not reached, load at N ms, connected not reached, ready not reached."
    ]]);
  });

  it("logs the steps it knows when the provider keeps no pages or the session is not found, once however many projects configure it", async () => {
    const fake = new FakeSessionRun();
    const diagnostics = new BrowserSessionDiagnostics();
    diagnostics.configureVitest(fake.context);
    diagnostics.configureVitest(fake.context);
    const lost = new FakeSessionRun();
    lost.sessions.getSession = () => undefined;
    new BrowserSessionDiagnostics().configureVitest(lost.context);
    const withoutPages = fake.sessions.createSession("s1", new SessionProject(new SessionBrowser(new FakePageProvider())));
    const withoutBrowser = lost.sessions.createSession("s2", new SessionProject());
    fake.answer("s1", FakeSessionRun.timeout("s1"));
    lost.answer("s2", FakeSessionRun.timeout("s2"));

    await Promise.allSettled([withoutPages, withoutBrowser]);
    assert.deepEqual([FakeSessionRun.timeless(fake.logged.join("\n")), FakeSessionRun.timeless(lost.logged.join("\n"))], [
      ["Browser session s1 did not connect: page not reached, domcontentloaded not reached, load not reached, connected not reached, ready not reached."],
      ["Browser session s2 did not connect: page not reached, domcontentloaded not reached, load not reached, connected not reached, ready not reached."]
    ]);
  });

  it("masks every token in what it logs, as in a failed WebSocket's address that carries the run's API token", async () => {
    const fake = new FakeSessionRun();
    new BrowserSessionDiagnostics().configureVitest(fake.context);
    const provider = new FakePageProvider(new Map());
    const opening = fake.sessions.createSession("s1", new SessionProject(new SessionBrowser(provider)));
    const opened = new FakePage();
    provider.pages?.set("s1", opened);
    opened.emit("request", new FakePageRequest("http://127.0.0.1:24316/__vitest_test__/?sessionId=s1&token=pending1"));
    opened.emit("requestfailed", new FakePageRequest("ws://127.0.0.1:24316/__vitest_browser_api__?type=tester&token=failed2&sessionId=s1", "net::ERR_CONNECTION_REFUSED"));
    opened.emit("console", new FakePageMessage("error", "WebSocket connection to 'ws://127.0.0.1:24316/__vitest_browser_api__?type=tester&sessionId=s1&token=Secret_3-x' failed"));
    fake.answer("s1", FakeSessionRun.timeout("s1"));

    await assert.rejects(opening);
    assert.deepEqual(FakeSessionRun.timeless(fake.logged[0]).slice(1), [
      "  Still loading: http://127.0.0.1:24316/__vitest_test__/?sessionId=s1&token=***",
      "  Request failed: ws://127.0.0.1:24316/__vitest_browser_api__?type=tester&token=***&sessionId=s1 (net::ERR_CONNECTION_REFUSED)",
      "  Console error: WebSocket connection to 'ws://127.0.0.1:24316/__vitest_browser_api__?type=tester&sessionId=s1&token=***' failed"
    ]);
  });

  it("says it is off when the run keeps no browser sessions", () => {
    const run = new SessionRun();

    new BrowserSessionDiagnostics().configureVitest(new SessionRunContext(run));

    assert.deepEqual(run.logger.lines, ["Browser session diagnostics are off: this Vitest keeps no browser sessions to follow."]);
  });
});
