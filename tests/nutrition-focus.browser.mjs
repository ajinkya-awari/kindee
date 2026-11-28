// Run with Playwright and Chrome available against a running KinDee build.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const thai of [false, true]) {
    const label = (en, th) => thai ? th : en;
    const page = await browser.newPage({ locale: label("en-GB", "th-TH"), viewport: { width: 375, height: 812 } });
    page.setDefaultTimeout(6500);
    await page.goto(process.argv[2] ?? "http://localhost:3000");
    const button = (name) => page.getByRole("button", { name, exact: true });
    const link = (name) => page.getByRole("link", { name, exact: true });
    await link(label("Log a meal", "บันทึกมื้ออาหาร")).click();
    await page.locator(".composer textarea").fill(label("pad kra pao and thai tea", "ผัดกะเพราไก่กับชาไทย"));
    await button(label("Send", "ส่ง")).click();
    await button(label("Review entry", "ตรวจสอบรายการ")).click();
    await button(label("Confirm meal", "ยืนยันมื้ออาหาร")).click();
    for (const name of [label("Home", "หน้าหลัก"), label("Health", "สุขภาพ")]) {
      await link(name).click();
      const panel = page.locator(".nutrient-focus");
      const details = panel.locator("details");
      const protein = label("Protein", "โปรตีน");
      assert.match(await panel.locator(":scope > .nutrient-row").filter({ hasText: protein }).innerText(), /32/);
      await panel.getByText(label("All nutrients", "สารอาหารทั้งหมด"), { exact: true }).click();
      assert.equal(await details.locator(".nutrient-row").count(), 12);
      const row = (title) => details.locator(".nutrient-row").filter({ has: page.getByText(title, { exact: true }) });
      assert.match(await row(label("Energy", "พลังงาน")).innerText(), /800/);
      assert.match(await row(label("Cholesterol", "คอเลสเตอรอล")).innerText(), /130/);
      assert.match(await row(label("Free sugar", "น้ำตาลอิสระ")).innerText(), new RegExp(label("Unavailable", "ไม่มีข้อมูล")));
      assert.ok((await details.innerText()).includes("foods.csv TH005"));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= 375), true);
    }
    console.log(label("English", "Thai"), "confirmed lunch, full nutrition focus on Home and Health at 375px passed");
    await page.close();
  }
} finally { await browser.close(); }
