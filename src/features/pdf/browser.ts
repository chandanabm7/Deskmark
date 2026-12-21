import { existsSync } from 'node:fs';
import puppeteer, { type Browser } from 'puppeteer-core';

const LOCAL_CHROME_PATHS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

let browserPromise: Promise<Browser> | null = null;

function isServerless(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.AWS_EXECUTION_ENV);
}

function findLocalChrome(): string | null {
  const fromEnv = process.env.CHROME_EXECUTABLE_PATH;
  if (fromEnv && existsSync(fromEnv)) return fromEnv;
  for (const candidate of LOCAL_CHROME_PATHS) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

async function launchBrowser(): Promise<Browser> {
  if (isServerless()) {
    const chromiumModule = await import('@sparticuz/chromium');
    const chromium = chromiumModule.default;
    const executablePath = await chromium.executablePath();
    return puppeteer.launch({
      args: await puppeteer.defaultArgs({ args: chromium.args, headless: 'shell' }),
      executablePath,
      headless: 'shell',
      defaultViewport: { width: 794, height: 1123, deviceScaleFactor: 1 },
    });
  }

  const executablePath = findLocalChrome();
  if (!executablePath) {
    throw new Error(
      'No local Chrome or Chromium was found for PDF rendering. Set CHROME_EXECUTABLE_PATH in .env.local.',
    );
  }
  return puppeteer.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none', '--disable-gpu'],
    defaultViewport: { width: 794, height: 1123, deviceScaleFactor: 1 },
  });
}

/** Reuse one browser per warm function instance. A new PDF opens its own page. */
export async function getPdfBrowser(): Promise<Browser> {
  if (browserPromise) {
    const existing = await browserPromise.catch(() => null);
    if (existing?.connected) return existing;
    browserPromise = null;
  }
  browserPromise = launchBrowser().catch((error) => {
    browserPromise = null;
    throw error;
  });
  const browser = await browserPromise;
  browser.on('disconnected', () => {
    browserPromise = null;
  });
  return browser;
}

/** Exposed so tests can close the pooled browser. */
export async function closePdfBrowser(): Promise<void> {
  if (!browserPromise) return;
  const browser = await browserPromise.catch(() => null);
  browserPromise = null;
  if (browser) await browser.close().catch(() => undefined);
}
