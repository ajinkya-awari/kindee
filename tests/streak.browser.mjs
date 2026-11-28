// Run against a local build with Playwright and Chrome available.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const thai of [false, true]) {
    const page = await browser.newPage({ locale: thai ? "th-TH" : "en-GB", viewport: { width: 375, height: 812 } });
    const label = (english, translation) => thai ? translation : english;
    const button = (name) => page.getByRole("button", { name, exact: true });
    const currentDiary = () => page.evaluate(() => JSON.parse(localStorage.getItem("kindee.diary.v1")));
    const locked = label("Open a swap preview to earn the First swap badge.", "เปิดดูตัวอย่างเมนูทดแทนเพื่อรับเหรียญลองเปลี่ยนครั้งแรก");
    const earned = label("First swap · Preview opened", "ลองเปลี่ยนครั้งแรก · เปิดดูตัวอย่างแล้ว");
    const error = label("Couldn’t save the badge in this browser.", "บันทึกเหรียญในเบราว์เซอร์นี้ไม่สำเร็จ");
    const errors = [];
    page.on("pageerror", (event) => errors.push(event.message));
    page.setDefaultTimeout(4000);
    await page.goto(process.argv[2] ?? "http://127.0.0.1:3000");
    await page.getByText(locked, { exact: true }).waitFor();
    const send = async (message) => {
      await page.locator(".composer textarea").fill(message);
      await button(label("Send", "ส่ง")).click();
    };
    const open = button(label("Swap it", "ลองเปลี่ยน")).first();
    await send("pad kra pao and thai tea");
    await send("swap this");
    await open.click();
    assert.equal(await currentDiary(), null);
    await button(label("Close preview", "ปิดตัวอย่าง")).click();
    await button(label("Review entry", "ตรวจสอบรายการ")).click();
    if (!thai) {
      const quantities = page.getByRole("dialog").getByRole("spinbutton");
      assert.equal(await quantities.count(), 2);
      for (const quantity of await quantities.all()) await quantity.fill("2");
    }
    await button(label("Confirm meal", "ยืนยันมื้ออาหาร")).click();
    await page.getByText(label("1-day logging streak", "บันทึกมื้ออาหารต่อเนื่อง 1 วัน")).waitFor();
    const saved = await currentDiary();
    assert.equal(saved.length, 1);
    if (thai) {
      await button(label("Swaps", "ตัวเลือกทดแทน")).click();
    } else {
      await page.getByText("Cha Thai · ฿80.00", { exact: true }).waitFor();
      await send("score this");
      await page.locator(".turn").last().getByText("40/100", { exact: true }).waitFor();
      await send("swap this");
    }
    const eligibleOpen = thai ? open : page.locator(".turn").last().getByRole("button", { name: "Swap it", exact: true }).first();
    await eligibleOpen.waitFor();
    assert.deepEqual(await currentDiary(), saved);
    // A denied diary write must still allow the simulated score to be viewed and retried.
    await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (...args) {
        Storage.prototype.setItem = original;
        throw new DOMException(args[0], "QuotaExceededError");
      };
    });
    await eligibleOpen.click();
    await page.getByText(error, { exact: true }).waitFor();
    await page.getByRole("status").getByText(thai ? /100\/100/ : /65\/100/).waitFor();
    assert.deepEqual(await currentDiary(), saved);
    await button(label("Close preview", "ปิดตัวอย่าง")).click();
    await eligibleOpen.click();
    const marked = [{ ...saved[0], firstSwapPreview: true }];
    assert.deepEqual(await currentDiary(), marked);
    await button(label("Close preview", "ปิดตัวอย่าง")).click();
    await eligibleOpen.click();
    await page.reload();
    await page.getByText(earned, { exact: true }).waitFor();
    await page.locator(".wellness").click();
    await page.getByText(thai ? "75/100" : "40/100", { exact: true }).last().waitFor();
    assert.deepEqual(await currentDiary(), marked);
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), ["kindee.diary.v1"]);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= 375), true);
    assert.deepEqual(errors, []);
    await page.close();
    console.log(label("English", "Thai"), "375 × 812 streak and preview badge flow passed");
  }
} finally {
  await browser.close();
}
