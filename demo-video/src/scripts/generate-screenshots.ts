// ============================================
// Browserless Screenshot Generator
// Captures app screenshots for demo video
// ============================================
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

const BROWSERLESS_TOKEN = process.env.BROWSERLESS_TOKEN!;
const BROWSERLESS_URL = process.env.BROWSERLESS_URL || 'http://browserless.158.158.1.40.sslip.io';
const APP_URL = process.env.APP_URL || 'http://localhost:3000';
const OUTPUT_DIR = join(import.meta.dir, '../../public/screenshots');

// Pages to screenshot
const SCREENSHOTS = [
  {
    id: 'dashboard',
    path: '/',
    description: 'Main dashboard with stat cards and activity feed',
    waitForSelector: 'main',
  },
  {
    id: 'converts-kanban',
    path: '/converts',
    description: 'Convert management Kanban board',
    waitForSelector: 'main',
  },
  {
    id: 'analytics',
    path: '/analytics',
    description: 'Analytics dashboard with charts',
    waitForSelector: 'main',
  },
  {
    id: 'sequences',
    path: '/automation/sequences',
    description: 'Automation sequence builder',
    waitForSelector: 'main',
  },
  {
    id: 'convert-detail',
    path: '/converts/1',
    description: 'Convert detail page with health score',
    waitForSelector: 'main',
  },
];

async function takeScreenshot(
  url: string,
  opts: { waitForSelector?: string } = {},
): Promise<Buffer> {
  const endpoint = `${BROWSERLESS_URL}/screenshot?token=${BROWSERLESS_TOKEN}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url,
      options: {
        fullPage: false,
        type: 'png',
      },
      viewport: {
        width: 1920,
        height: 1080,
        deviceScaleFactor: 2,
      },
      gotoOptions: {
        waitUntil: 'networkidle2',
        timeout: 30000,
      },
      ...(opts.waitForSelector && {
        waitForSelector: {
          selector: opts.waitForSelector,
          timeout: 10000,
        },
      }),
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Browserless error: ${res.status} ${errText}`);
  }

  const buffer = await res.arrayBuffer();
  return Buffer.from(buffer);
}

async function main() {
  if (!BROWSERLESS_TOKEN) {
    console.error('BROWSERLESS_TOKEN not set in .env');
    process.exit(1);
  }

  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log('Capturing app screenshots...');
  console.log(`App URL: ${APP_URL}`);
  console.log(`Browserless: ${BROWSERLESS_URL}\n`);

  // First, try to login and get a session cookie
  // For screenshots, we'll use the app URL directly
  // Note: The app needs to be accessible from the Browserless server

  for (const screenshot of SCREENSHOTS) {
    const fullUrl = `${APP_URL}${screenshot.path}`;
    const outputPath = join(OUTPUT_DIR, `${screenshot.id}.png`);

    console.log(`Capturing: ${screenshot.id} (${fullUrl})...`);

    try {
      const buffer = await takeScreenshot(fullUrl, {
        waitForSelector: screenshot.waitForSelector,
      });
      writeFileSync(outputPath, buffer);
      const sizeKB = Math.round(buffer.byteLength / 1024);
      console.log(`  Saved: ${outputPath} (${sizeKB} KB)`);
    } catch (err) {
      console.error(`  ERROR for ${screenshot.id}:`, err);
    }

    await new Promise((r) => setTimeout(r, 2000));
  }

  console.log('\nScreenshot capture complete!');
  console.log(`Files saved to: ${OUTPUT_DIR}`);
}

main().catch(console.error);
