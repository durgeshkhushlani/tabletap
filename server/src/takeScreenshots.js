const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT_DIR = path.resolve('..', 'screenshots');
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  console.log('Browser launched successfully.');

  // Helper to wait
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // ==========================================
  // 1. SLIDE 5: Phone Screenshots
  // ==========================================
  const phonePage = await browser.newPage();
  await phonePage.setViewport({ width: 390, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

  // 1.1 Slide 5 - Phone 1: Table confirm + Name
  console.log('Capturing Slide 5 - Phone 1: Table + Name...');
  await phonePage.goto('http://localhost:5173/r/spice-garden/t/1', { waitUntil: 'networkidle2' });
  await phonePage.waitForSelector('input');
  await phonePage.type('input', 'Aarav Sharma');
  await delay(500);
  const s5_1 = path.join(OUT_DIR, 'slide5_table_name.png');
  await phonePage.screenshot({ path: s5_1 });
  console.log('Saved:', s5_1);

  // 1.2 Slide 5 - Phone 2: Menu + Cart
  console.log('Capturing Slide 5 - Phone 2: Menu + Cart...');
  // Click "View menu"
  await phonePage.click('button.primary');
  await phonePage.waitForSelector('.card strong');
  await delay(1000);

  // Add some items to cart
  const buttons = await phonePage.$$('.card button');
  // Click '+' on first few items
  for (const btn of buttons) {
    const text = await phonePage.evaluate((el) => el.textContent, btn);
    if (text === '+') {
      await btn.click();
      await delay(200);
      await btn.click(); // 2 items
      break;
    }
  }
  // Also add note
  const noteInput = await phonePage.$('.card input');
  if (noteInput) {
    await noteInput.type('make it crispy');
  }
  await delay(500);
  const s5_2 = path.join(OUT_DIR, 'slide5_menu_cart.png');
  await phonePage.screenshot({ path: s5_2 });
  console.log('Saved:', s5_2);

  // 1.3 Slide 5 - Phone 3: Order Tracker
  console.log('Capturing Slide 5 - Phone 3: Order Tracker...');
  // Place the order
  const placeBtn = await phonePage.$('.cartbar button.primary');
  if (placeBtn) {
    await placeBtn.click();
    await delay(1500);
  }
  const s5_3 = path.join(OUT_DIR, 'slide5_order_tracker.png');
  await phonePage.screenshot({ path: s5_3 });
  console.log('Saved:', s5_3);
  const guestOrderUrl = phonePage.url();

  await phonePage.close();

  // ==========================================
  // 2. SLIDE 6, 7, 8: Desktop Admin Screenshots
  // ==========================================
  const desktopPage = await browser.newPage();
  await desktopPage.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });

  // Login as Owner
  console.log('Logging in as Owner...');
  await desktopPage.goto('http://localhost:5173/admin/login', { waitUntil: 'networkidle2' });
  await desktopPage.waitForSelector('input[type="email"]');
  await desktopPage.type('input[type="email"]', 'owner@spicegarden.com');
  await desktopPage.type('input[type="password"]', 'demo1234');
  await desktopPage.click('button.primary');
  await desktopPage.waitForSelector('nav.nav');
  await delay(1500);

  // 2.1 Slide 6: Kitchen Board
  console.log('Capturing Slide 6: Kitchen Board...');
  await desktopPage.goto('http://localhost:5173/admin', { waitUntil: 'networkidle2' });
  await delay(1500);
  const s6 = path.join(OUT_DIR, 'slide6_kitchen_board.png');
  await desktopPage.screenshot({ path: s6 });
  console.log('Saved:', s6);

  // 2.2 Slide 7: Tables & QR Codes
  console.log('Capturing Slide 7: Tables & QR Codes...');
  await desktopPage.goto('http://localhost:5173/admin/tables', { waitUntil: 'networkidle2' });
  await desktopPage.waitForSelector('.card button');
  await delay(1000);
  // Click "Show QR" on Table 1 and Table 2
  const showQrButtons = await desktopPage.$$('.card button');
  for (let i = 0; i < Math.min(showQrButtons.length, 3); i++) {
    const text = await desktopPage.evaluate((el) => el.textContent, showQrButtons[i]);
    if (text === 'Show QR') {
      await showQrButtons[i].click();
      await delay(500);
    }
  }
  await delay(1000);
  const s7 = path.join(OUT_DIR, 'slide7_tables_qr.png');
  await desktopPage.screenshot({ path: s7 });
  console.log('Saved:', s7);

  // 2.3 Slide 8: Reports
  console.log('Capturing Slide 8: Reports...');
  await desktopPage.goto('http://localhost:5173/admin/reports', { waitUntil: 'networkidle2' });
  await desktopPage.waitForSelector('.stat');
  await delay(1500);
  const s8 = path.join(OUT_DIR, 'slide8_sales_report.png');
  await desktopPage.screenshot({ path: s8 });
  console.log('Saved:', s8);

  // ==========================================
  // 3. SLIDE 21: Side-by-side Backup (Guest Tracker + Kitchen Board)
  // ==========================================
  console.log('Capturing Slide 21: Side-by-side Demo Backup...');
  const sideBySidePage = await browser.newPage();
  await sideBySidePage.setViewport({ width: 1400, height: 750, deviceScaleFactor: 2 });

  // We can render an HTML page with two iframes side-by-side!
  const sideHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { margin: 0; background: #0f172a; font-family: sans-serif; display: flex; height: 100vh; overflow: hidden; }
        .pane-guest { width: 380px; height: 100%; border-right: 3px solid #334155; box-shadow: 4px 0 24px rgba(0,0,0,0.4); display: flex; flex-direction: column; }
        .pane-kitchen { flex: 1; height: 100%; display: flex; flex-direction: column; }
        .header { background: #1e293b; color: #f8fafc; padding: 10px 16px; font-weight: 600; font-size: 14px; border-bottom: 1px solid #334155; }
        iframe { width: 100%; flex: 1; border: none; }
      </style>
    </head>
    <body>
      <div class="pane-guest">
        <div class="header">📱 Customer Phone View (Table 1)</div>
        <iframe src="${guestOrderUrl}"></iframe>
      </div>
      <div class="pane-kitchen">
        <div class="header">💻 Kitchen Display Screen (Live Auto-refresh)</div>
        <iframe src="http://localhost:5173/admin"></iframe>
      </div>
    </body>
    </html>
  `;
  await sideBySidePage.setContent(sideHtml);
  await delay(2500);
  const s21 = path.join(OUT_DIR, 'slide21_demo_side_by_side.png');
  await sideBySidePage.screenshot({ path: s21 });
  console.log('Saved:', s21);

  await browser.close();
  console.log('All screenshots captured successfully!');
}

run().catch((err) => {
  console.error('Error taking screenshots:', err);
  process.exit(1);
});

