import { NextRequest, NextResponse } from 'next/server';
import { uploadToDrive } from '@/lib/google-drive';
import { generateHtml } from '@/lib/html-template';
import { generatePdf } from '@/lib/pdf-generator';
import type { GeneratedContent } from '@/types';

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    const { content } = (await request.json()) as { content: GeneratedContent };

    if (!process.env.GOOGLE_REFRESH_TOKEN) {
      return NextResponse.json(
        { error: 'Google Drive 연동이 필요합니다. /api/drive/auth 를 통해 먼저 인증하세요.' },
        { status: 401 },
      );
    }

    const workbookHtml = generateHtml(content, 'workbook');
    const solutionHtml = generateHtml(content, 'solution');
    const workbookPdfBuffer = await generatePdf(content, 'workbook');
    const solutionPdfBuffer = await generatePdf(content, 'solution');

    const uploaded = await uploadToDrive(content.unitName, [
      { name: '교재.html', content: workbookHtml, mimeType: 'text/html' },
      { name: '교재.pdf', content: Buffer.from(workbookPdfBuffer), mimeType: 'application/pdf' },
      { name: '해설.html', content: solutionHtml, mimeType: 'text/html' },
      { name: '해설.pdf', content: Buffer.from(solutionPdfBuffer), mimeType: 'application/pdf' },
    ]);

    return NextResponse.json({ uploaded });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Google Drive 업로드 실패';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
