import type { ExportDocType } from '@/types';
import type { GeneratedContent } from '@/types';
import { generateHtml } from './html-template';

export async function generatePdf(content: GeneratedContent, docType: ExportDocType): Promise<Buffer> {
  const html = generateHtml(content, docType);

  // Use @sparticuz/chromium for Vercel / serverless; fall back to local Chrome for dev
  let executablePath: string;
  let launchArgs: string[];

  if (process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const chromium = (await import('@sparticuz/chromium')).default;
    executablePath = await chromium.executablePath();
    launchArgs = chromium.args;
  } else {
    // Local development: use system Chrome
    const candidates = [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium-browser',
    ];
    const { existsSync } = await import('fs');
    executablePath = candidates.find(existsSync) ?? '';
    launchArgs = ['--no-sandbox', '--disable-setuid-sandbox'];
  }

  const puppeteer = (await import('puppeteer-core')).default;
  const browser = await puppeteer.launch({
    executablePath,
    args: launchArgs,
    headless: true,
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    // Wait for KaTeX to render
    await new Promise((r) => setTimeout(r, 1500));

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}
