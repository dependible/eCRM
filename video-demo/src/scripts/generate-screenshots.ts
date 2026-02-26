import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

const BROWSERLESS_TOKEN = process.env.BROWSERLESS_TOKEN!;
const BROWSERLESS_URL = process.env.BROWSERLESS_URL || "http://browserless.158.158.1.40.sslip.io";
const APP_URL = process.env.APP_URL || "http://localhost:3000";
const OUTPUT_DIR = join(process.cwd(), "public", "screenshots");

interface ScreenshotConfig {
  id: string;
  path: string;
  selector?: string;
  viewport: { width: number; height: number };
  waitFor?: number;
}

const SCREENSHOTS: ScreenshotConfig[] = [
  {
    id: "dashboard",
    path: "/",
    viewport: { width: 1920, height: 1080 },
    waitFor: 3000,
  },
  {
    id: "converts-kanban",
    path: "/?view=kanban",
    viewport: { width: 1920, height: 1080 },
    waitFor: 3000,
  },
  {
    id: "converts-table",
    path: "/?view=converts",
    viewport: { width: 1920, height: 1080 },
    waitFor: 3000,
  },
  {
    id: "ai-insights",
    path: "/?view=ai",
    viewport: { width: 1920, height: 1080 },
    waitFor: 3000,
  },
  {
    id: "sequences",
    path: "/?view=sequences",
    viewport: { width: 1920, height: 1080 },
    waitFor: 3000,
  },
  {
    id: "analytics",
    path: "/?view=analytics",
    viewport: { width: 1920, height: 1080 },
    waitFor: 3000,
  },
  {
    id: "health-scores",
    path: "/?view=health",
    viewport: { width: 1920, height: 1080 },
    waitFor: 3000,
  },
];

async function captureScreenshot(config: ScreenshotConfig): Promise<void> {
  const { id, path, viewport, waitFor = 2000 } = config;
  const fullUrl = `${APP_URL}${path}`;

  console.log(`\n📸 Capturing: ${id}`);
  console.log(`   URL: ${fullUrl}`);

  const puppeteerCode = `
    const page = await browser.newPage();
    await page.setViewport({ width: ${viewport.width}, height: ${viewport.height} });
    
    await page.goto('${fullUrl}', { 
      waitUntil: 'networkidle2',
      timeout: 30000 
    });
    
    await page.waitForTimeout(${waitFor});
    
    const screenshot = await page.screenshot({ 
      type: 'png',
      fullPage: false
    });
    
    await page.close();
    
    return screenshot;
  `;

  const response = await fetch(
    `${BROWSERLESS_URL}/content?token=${BROWSERLESS_TOKEN}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        code: puppeteerCode,
        context: {
          min: true,
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Browserless API error (${response.status}): ${error}`);
  }

  const imageBuffer = Buffer.from(await response.arrayBuffer());
  const outputPath = join(OUTPUT_DIR, `${id}.png`);

  writeFileSync(outputPath, imageBuffer);
  console.log(`   💾 Saved: ${outputPath}`);
}

async function main() {
  console.log("📸 Dependify Demo Screenshot Capture");
  console.log("====================================\n");

  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log(`📡 Browserless URL: ${BROWSERLESS_URL}`);
  console.log(`🌐 App URL: ${APP_URL}`);

  for (const config of SCREENSHOTS) {
    try {
      await captureScreenshot(config);
    } catch (error) {
      console.error(`❌ Failed to capture ${config.id}:`, error);
    }
  }

  console.log("\n✨ Screenshot capture complete!");
}

main().catch(console.error);
