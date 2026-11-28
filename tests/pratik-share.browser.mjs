// Run with Playwright and Chrome available against a running KinDee build.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const thai of [false, true]) {
    const label = (en, th) => thai ? th : en;
    const page = await browser.newPage({ locale: label("en-GB", "th-TH"), viewport: { width: 375, height: 812 } });
    await page.addInitScript(() => {
      const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
      const items = [{ foodId: "TH001", servings: 1 }, { foodId: "TH005", servings: 1 }];
      localStorage.setItem("kindee.diary.v1", JSON.stringify([{ id: "lunch", date, items }]));
      localStorage.setItem(`kindee.water.v1.${date}`, "[250,250,250,250]");
      localStorage.setItem("kindee.water.settings.v1", JSON.stringify({ size: 250, goal: 750 }));
    });
    await page.goto(process.argv[2] ?? "http://localhost:3000");
    const bar = page.getByRole("region", { name: label("Water log", "บันทึกน้ำดื่ม"), exact: true }).getByRole("progressbar");
    assert.match(await bar.getAttribute("aria-valuetext"), /133%/);
    assert.equal(await bar.getAttribute("aria-valuenow"), "750");
    await page.getByRole("button", { name: label("Create share card", "สร้างการ์ดแชร์"), exact: true }).click();
    const bouquet = page.getByRole("checkbox", { name: label("Thai bouquet and score status", "ช่อดอกไม้ไทยและสถานะคะแนน"), exact: true });
    const number = page.getByRole("checkbox", { name: label("Include my provisional Sodium & Sugar Score", "แสดงคะแนนโซเดียมและน้ำตาลเบื้องต้นของฉัน"), exact: true });
    const art = page.getByRole("img", { name: label("KinDee share card preview", "ตัวอย่างการ์ด KinDee"), exact: true });
    assert.equal(await bouquet.isChecked(), false);
    assert.equal(await number.isChecked(), false);
    assert.equal(await art.locator("[data-stage='bloom']").count(), 0);
    assert.ok(!(await art.textContent()).includes("/100"));
    async function downloadPng(height) {
      const next = page.waitForEvent("download");
      await page.getByRole("link", { name: label("Download PNG", "ดาวน์โหลด PNG"), exact: true }).click();
      const file = await next;
      const bytes = await readFile(await file.path());
      assert.equal(bytes.toString("ascii", 1, 4), "PNG");
      assert.equal(bytes.readUInt32BE(16), 1080);
      assert.equal(bytes.readUInt32BE(20), height);
      return bytes;
    }
    const plain = await downloadPng(1920);
    await bouquet.check();
    assert.ok(await art.locator("[data-stage='bloom']").count() > 0);
    assert.ok(!(await art.textContent()).includes("/100"));
    assert.ok(!plain.equals(await downloadPng(1920)));
    await number.check();
    await page.getByLabel(label("Image format", "ขนาดรูปภาพ")).selectOption("feed");
    assert.match(await art.textContent(), /75\s*\/100/);
    await downloadPng(1350);
    await page.close();
    console.log(label("English", "Thai"), "water percentage, optional bouquet, numerical score and PNG exports passed");
  }
} finally { await browser.close(); }
