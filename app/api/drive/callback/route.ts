import { NextRequest, NextResponse } from 'next/server';
import { exchangeCodeForTokens } from '@/lib/google-drive';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  if (error) {
    return new NextResponse(
      `<html><body style="font-family:sans-serif;padding:40px">
        <h2 style="color:red">인증 실패</h2>
        <p>${error}</p>
        <a href="/">돌아가기</a>
      </body></html>`,
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
  }

  if (!code) {
    return NextResponse.json({ error: '인증 코드가 없습니다.' }, { status: 400 });
  }

  try {
    const tokens = await exchangeCodeForTokens(code);

    return new NextResponse(
      `<html><body style="font-family:sans-serif;padding:40px;max-width:600px;margin:0 auto">
        <h2 style="color:#7C3AED">Google Drive 연동 완료</h2>
        <p>아래 <strong>refresh_token</strong>을 복사하여 Vercel 환경변수 <code>GOOGLE_REFRESH_TOKEN</code>에 설정하세요:</p>
        <textarea style="width:100%;height:80px;margin-top:12px;padding:8px;border:2px solid #7C3AED;border-radius:8px;font-family:monospace;font-size:12px"
          readonly>${tokens.refresh_token || '(이미 발급된 토큰이 있습니다. 처음 설정 시 consent 파라미터를 확인하세요.)'}</textarea>
        <p style="margin-top:16px;color:#6B7280;font-size:14px">.env.local의 GOOGLE_REFRESH_TOKEN에 위 값을 붙여넣은 후 서버를 재시작하세요.</p>
        <a href="/" style="display:inline-block;margin-top:16px;padding:8px 20px;background:#7C3AED;color:white;text-decoration:none;border-radius:8px">앱으로 돌아가기</a>
      </body></html>`,
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : '토큰 교환 실패';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
