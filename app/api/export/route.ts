import { NextRequest, NextResponse } from 'next/server';
import { generateHtml } from '@/lib/html-template';
import { generatePdf } from '@/lib/pdf-generator';
import type { GeneratedContent, ExportDocType, ExportFormat } from '@/types';

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const content = body.content as GeneratedContent;
    const docType = body.docType as ExportDocType;
    const format = body.format as ExportFormat;

    if (!content || !docType || !format) {
      return NextResponse.json({ error: '잘못된 요청 형식입니다.' }, { status: 400 });
    }

    const docLabel = docType === 'workbook' ? '교재' : '해설';

    if (format === 'html') {
      const html = generateHtml(content, docType);
      return new NextResponse(html, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(docLabel)}.html`,
        },
      });
    }

    if (format === 'pdf') {
      const pdfBuffer = await generatePdf(content, docType);
      return new NextResponse(new Uint8Array(pdfBuffer), {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(docLabel)}.pdf`,
        },
      });
    }

    return NextResponse.json({ error: '지원하지 않는 형식입니다.' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : '내보내기 중 오류가 발생했습니다.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
