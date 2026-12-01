const { spawn, fork } = require('child_process');
const http = require('http');
const path = require('path');
const fs = require('fs');
const puppeteer = require('puppeteer-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT_DIR = path.resolve(__dirname, '..', '..', 'screenshots');
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

function waitForHttp(url, timeoutMs = 30000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      http.get(url, (res) => {
        resolve();
      }).on('error', (err) => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Timeout waiting for ${url}`));
        } else {
          setTimeout(check, 500);
        }
      });
    };
    check();
  });
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  console.log('1. Starting TableTap backend server...');
  const serverProcess = fork(path.resolve(__dirname, 'index.js'), [], {
    cwd: path.resolve(__dirname, '..'),
    env: process.env,
    stdio: 'inherit',
  });

  console.log('2. Starting TableTap client (Vite)...');
  const clientDir = path.resolve(__dirname, '..', '..', 'client');
  const clientProcess = spawn('cmd.exe', ['/c', 'npx vite --port 5173'], {
    cwd: clientDir,
    env: process.env,
    stdio: 'inherit',
    shell: true,
  });

  try {
    console.log('Waiting for backend on http://localhost:5000/api/tables ...');
    // server check
    await waitForHttp('http://localhost:5000');
    console.log('Backend is UP.');

    console.log('Waiting for frontend on http://localhost:5173 ...');
    await waitForHttp('http://localhost:5173');
    console.log('Frontend is UP.');

    await delay(1000);

    console.log('Launching browser...');
    const browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    // ------------------------------------------
    // SLIDE 5: Phone Screenshots
    // ------------------------------------------
    const phonePage = await browser.newPage();
    await phonePage.setViewport({ width: 390, height: 750, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

    // Phone 1: Table confirm + Name input
    console.log('Capturing Slide 5 - Phone 1 (Table + Name)...');
    await phonePage.goto('http://localhost:5173/r/spice-garden/t/1', { waitUntil: 'networkidle2' });
    await phonePage.waitForSelector('input');
    await phonePage.type('input', 'Aarav Sharma');
    await delay(500);
    const s5_1 = path.join(OUT_DIR, 'slide5_table_name.png');
    await phonePage.screenshot({ path: s5_1 });
    console.log('Saved:', s5_1);

    // Phone 2: Menu + Cart
    console.log('Capturing Slide 5 - Phone 2 (Menu + Cart)...');
    await phonePage.click('button.primary'); // View menu
    await phonePage.waitForSelector('.card strong');
    await delay(1000);

    // Add items to cart
    const cards = await phonePage.$$('.card');
    for (let i = 0; i < Math.min(cards.length, 3); i++) {
      const addBtn = await cards[i].$('button:last-of-type');
      if (addBtn) {
        await addBtn.click();
        await delay(150);
        if (i === 0) await addBtn.click();
      }
    }
    const noteInput = await phonePage.$('.card input');
    if (noteInput) {
      await noteInput.type('extra butter please');
    }
    await delay(600);
    const s5_2 = path.join(OUT_DIR, 'slide5_menu_cart.png');
    await phonePage.screenshot({ path: s5_2 });
    console.log('Saved:', s5_2);

    // Phone 3: Order Tracker
    console.log('Capturing Slide 5 - Phone 3 (Order Tracker)...');
    const placeBtn = await phonePage.$('.cartbar button.primary');
    if (placeBtn) {
      await placeBtn.click();
      await delay(2000);
    }
    const orderUrl = phonePage.url();
    const s5_3 = path.join(OUT_DIR, 'slide5_order_tracker.png');
    await phonePage.screenshot({ path: s5_3 });
    console.log('Saved:', s5_3);
    await phonePage.close();

    // ------------------------------------------
    // DESKTOP: Slide 6, 7, 8
    // ------------------------------------------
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

    // Slide 6: Kitchen Board
    console.log('Capturing Slide 6 (Kitchen Board)...');
    await desktopPage.goto('http://localhost:5173/admin', { waitUntil: 'networkidle2' });
    await delay(1500);
    const s6 = path.join(OUT_DIR, 'slide6_kitchen_board.png');
    await desktopPage.screenshot({ path: s6 });
    console.log('Saved:', s6);

    // Slide 7: Tables & QR Codes
    console.log('Capturing Slide 7 (Tables & QR)...');
    await desktopPage.goto('http://localhost:5173/admin/tables', { waitUntil: 'networkidle2' });
    await desktopPage.waitForSelector('.card button');
    await delay(1000);
    const qrButtons = await desktopPage.$$('.card button');
    for (let i = 0; i < Math.min(qrButtons.length, 4); i++) {
      const text = await desktopPage.evaluate((el) => el.textContent, qrButtons[i]);
      if (text === 'Show QR') {
        await qrButtons[i].click();
        await delay(300);
      }
    }
    await delay(1000);
    const s7 = path.join(OUT_DIR, 'slide7_tables_qr.png');
    await desktopPage.screenshot({ path: s7 });
    console.log('Saved:', s7);

    // Slide 8: Reports
    console.log('Capturing Slide 8 (Sales Report)...');
    await desktopPage.goto('http://localhost:5173/admin/reports', { waitUntil: 'networkidle2' });
    await desktopPage.waitForSelector('.stat');
    await delay(1500);
    const s8 = path.join(OUT_DIR, 'slide8_sales_report.png');
    await desktopPage.screenshot({ path: s8 });
    console.log('Saved:', s8);

    // ------------------------------------------
    // SLIDE 21: Live Demo Side-by-side
    // ------------------------------------------
    console.log('Capturing Slide 21 (Demo Side-by-Side)...');
    const sidePage = await browser.newPage();
    await sidePage.setViewport({ width: 1360, height: 740, deviceScaleFactor: 2 });
    const sideHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; background: #0f172a; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; height: 100vh; overflow: hidden; }
          .guest-col { width: 380px; height: 100%; border-right: 2px solid #334155; display: flex; flex-direction: column; background: #fff; }
          .kitchen-col { flex: 1; height: 100%; display: flex; flex-direction: column; background: #0f172a; }
          .bar { padding: 10px 16px; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; }
          .guest-bar { background: #ea580c; color: white; }
          .kitchen-bar { background: #1e293b; color: #94a3b8; border-bottom: 1px solid #334155; }
          iframe { width: 100%; flex: 1; border: none; }
        </style>
      </head>
      <body>
        <div class="guest-col">
          <div class="bar guest-bar">📱 Guest Mobile Tracker (Table 1)</div>
          <iframe src="${orderUrl}"></iframe>
        </div>
        <div class="kitchen-col">
          <div class="bar kitchen-bar">🖥️ Kitchen Display (Auto-polling every 5s)</div>
          <iframe src="http://localhost:5173/admin"></iframe>
        </div>
      </body>
      </html>
    `;
    await sidePage.setContent(sideHtml);
    await delay(2500);
    const s21 = path.join(OUT_DIR, 'slide21_demo_side_by_side.png');
    await sidePage.screenshot({ path: s21 });
    console.log('Saved:', s21);

    await browser.close();
    console.log('🎉 ALL SCREENSHOTS COMPLETED SUCCESSFULLY!');
  } finally {
    console.log('Cleaning up server processes...');
    try { serverProcess.kill(); } catch (e) {}
    try { clientProcess.kill(); } catch (e) {}
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
