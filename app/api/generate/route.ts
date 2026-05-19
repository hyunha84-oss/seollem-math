import { NextRequest, NextResponse } from 'next/server';
import { generateProblems } from '@/lib/anthropic';

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const unitName = (formData.get('unitName') as string) || '단원';

    if (!file) return NextResponse.json({ error: 'PDF 파일을 업로드해주세요.' }, { status: 400 });
    if (file.type !== 'application/pdf') return NextResponse.json({ error: 'PDF 파일만 업로드 가능합니다.' }, { status: 400 });

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');

    const content = await generateProblems(base64, unitName);
    return NextResponse.json(content);
  } catch (err) {
    const message = err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
