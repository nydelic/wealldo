import { chromium } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');

const iconPath = path.join(appRoot, 'static/icon-512.png');
const iconB64 = fs.readFileSync(iconPath).toString('base64');
const fontPath = path.join(
	appRoot,
	'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'
);
const fontB64 = fs.readFileSync(fontPath).toString('base64');

const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: 'Inter Variable';
    font-style: normal;
    font-weight: 100 900;
    src: url('data:font/woff2;base64,${fontB64}') format('woff2-variations');
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 50%, #1f1233 0%, #0d0713 55%, #07040a 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Inter Variable', sans-serif;
  }

  .brand-container {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 40px;
  }

  .logo-icon {
    width: 215px;
    height: 215px;
    object-fit: contain;
    filter: drop-shadow(0 16px 32px rgba(0, 0, 0, 0.75));
  }

  .brand-text {
    font-family: 'Inter Variable', sans-serif;
    font-size: 165px;
    font-weight: 800;
    letter-spacing: -3.5px;
    line-height: 1;
    background-image: linear-gradient(to right in oklab, oklch(0.452 0.211 324.591) 0%, oklch(0.558 0.288 302.321) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    padding-bottom: 8px; /* optical vertical balance with cap height */
    filter: drop-shadow(0 10px 24px rgba(168, 85, 247, 0.15));
  }
</style>
</head>
<body>
  <div class="brand-container">
    <img class="logo-icon" src="data:image/png;base64,${iconB64}" alt="Wealldo" />
    <span class="brand-text">Wealldo</span>
  </div>
</body>
</html>`;

const outputPath = path.join(appRoot, 'static/og-image.png');

async function main() {
	const browser = await chromium.launch();
	const page = await browser.newPage({
		viewport: { width: 1200, height: 630 },
		deviceScaleFactor: 1
	});

	await page.setContent(html, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);

	await page.screenshot({ path: outputPath, type: 'png' });
	await browser.close();
	console.log('Saved OG image to', outputPath);
}

main().catch(console.error);
