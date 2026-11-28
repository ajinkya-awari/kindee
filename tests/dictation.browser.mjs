// Run against a local build with Playwright and Chrome available.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ channel: "chrome" });
const url = process.argv[2] ?? "http://127.0.0.1:3000";

try {
  for (const api of [null, "SpeechRecognition", "webkitSpeechRecognition"]) {
    const page = await browser.newPage({ locale: "en-GB", viewport: { width: 375, height: 812 } });
    page.setDefaultTimeout(4000);
    await page.addInitScript((apiName) => {
      window.sessions = [];
      class Recognition {
        start() {
          window.sessions.push(this);
          this.late = this.onresult;
        }
        abort() { this.aborted = true; }
        result(text, isFinal = true) {
          this.late({ resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal })] });
        }
      }
      for (const name of ["SpeechRecognition", "webkitSpeechRecognition"]) {
        Object.defineProperty(window, name, { configurable: true, value: name === apiName ? Recognition : undefined });
      }
    }, api);
    await page.goto(url + "/#food");
    const message = page.locator(".composer textarea");
    const button = (name) => page.getByRole("button", { name, exact: true });
    await button("Send").waitFor();
    assert.equal(await page.evaluate(() => window.sessions.length), 0);
    assert.equal(await button("Send").isDisabled(), true);
    assert.equal(await button("Send").evaluate((el) => getComputedStyle(el).opacity), "1");
    assert.equal(await button("Scan barcode").count(), 0);
    if (!api) {
      assert.equal(await button("Dictate").count(), 0);
    } else {
      await message.fill("lunch");
      await button("Dictate").click();
      assert.equal(await page.evaluate(() => window.sessions.at(-1).lang), "en-US");
      await page.evaluate(() => window.sessions.at(-1).result("draft", false));
      assert.equal(await message.inputValue(), "lunch");
      await page.evaluate(() => { const session = window.sessions.at(-1); session.result("Thai tea"); session.onend?.(); });
      await page.waitForFunction(() => document.querySelector("textarea").value === "lunch Thai tea");
      assert.equal(await page.locator(".user-turn").count(), 0);
      await message.fill("edited");
      await button("Dictate").click();
      await button("ภาษาไทย").click();
      await page.evaluate(() => window.sessions.at(-1).result("late"));
      assert.equal(await message.inputValue(), "edited");
      assert.equal(await page.evaluate(() => window.sessions.at(-1).aborted), true);
      await button("พูดเพื่อพิมพ์").click();
      assert.equal(await page.evaluate(() => window.sessions.at(-1).lang), "th-TH");
      await button("ของชำ").click();
      await page.evaluate(() => window.sessions.at(-1).result("late"));
      assert.equal(await message.inputValue(), "");
      assert.equal(await page.evaluate(() => window.sessions.at(-1).aborted), true);
      await button("พูดเพื่อพิมพ์").click();
      await page.evaluate(() => window.sessions.at(-1).onerror({ error: "not-allowed" }));
      await page.getByRole("status").filter({ hasText: /ไมโครโฟน/ }).waitFor();
      await button("พูดเพื่อพิมพ์").click();
      await page.evaluate(() => { const session = window.sessions.at(-1); session.result("ชาไทย"); session.onend?.(); });
      await page.waitForFunction(() => document.querySelector("textarea").value === "ชาไทย");
      assert.equal(await page.locator(".user-turn").count(), 0);
      await button("พูดเพื่อพิมพ์").click();
      await page.getByRole("link", { name: /ร่วมทดลองใช้ KinDee/ }).click();
      await page.waitForURL(/\/pilot\?source=app/);
      assert.equal(await page.evaluate(() => window.sessions.at(-1).aborted), true);
    }
    await page.close();
    console.log(api ?? "unsupported", "375px dictation controls passed");
  }
} finally {
  await browser.close();
}
