# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

설렘수학 심화교재 자동 생성 웹앱. PDF 교재를 업로드하면 Claude AI가 THINK1(왕문제 수준), THINK2(왕중왕문제 수준) 유사 문제를 자동 생성하고 교재.html/pdf + 해설.html/pdf를 만들어 Google Drive에 저장한다.

## Commands

```bash
npm run dev      # 개발 서버 (localhost:3000)
npm run build    # 프로덕션 빌드
npm run lint     # ESLint
```

## Architecture

```
app/
  page.tsx                    # 메인 UI (4단계: 업로드→설정→생성→결과)
  api/
    generate/route.ts         # PDF → Anthropic API → GeneratedContent JSON
    export/route.ts           # GeneratedContent → HTML 또는 PDF (Puppeteer)
    drive/
      auth/route.ts           # Google OAuth2 시작 (redirect)
      callback/route.ts       # OAuth2 콜백 → refresh_token 표시
      upload/route.ts         # 4개 파일을 Drive "설렘수학/{단원명}" 폴더에 업로드

lib/
  anthropic.ts                # Claude API 호출 (PDF document + prompt caching)
  google-drive.ts             # OAuth2 client, 폴더 생성, 파일 업로드
  html-template.ts            # 교재/해설 HTML 생성 (KaTeX 수식 렌더링)
  pdf-generator.ts            # Puppeteer PDF 생성 (@sparticuz/chromium for Vercel)

types/index.ts                # Problem, GeneratedContent, ExportDocType, ExportFormat
```

## Environment Variables

`.env.local.example`를 복사하여 `.env.local` 생성:

```
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_CLIENT_ID=              # credentials.json에서
GOOGLE_CLIENT_SECRET=          # credentials.json에서
GOOGLE_REDIRECT_URI=http://localhost:3000/api/drive/callback
GOOGLE_REFRESH_TOKEN=          # /api/drive/auth 실행 후 취득
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Google Drive 초기 설정

1. `credentials.json`의 `client_id`, `client_secret`을 env에 복사
2. `http://localhost:3000/api/drive/auth` 접속 → Google 계정 로그인
3. 콜백 페이지에 표시되는 `refresh_token`을 `GOOGLE_REFRESH_TOKEN` env에 저장
4. Vercel 배포 시 `GOOGLE_REDIRECT_URI`를 Vercel URL로 변경

## PDF Generation (Vercel)

`@sparticuz/chromium` + `puppeteer-core` 사용. Vercel Pro 플랜 필요 (함수 크기 ~50MB, 실행시간 120초).
로컬 개발 시 시스템 Chrome이 자동 감지됨 (Windows: Program Files/Google/Chrome).

## Key Decisions

- Anthropic API에 PDF를 직접 `document` 타입으로 전송 (텍스트 추출 불필요, 이미지 기반 PDF도 지원)
- System prompt에 `cache_control: ephemeral` 적용으로 API 비용 절감
- HTML 템플릿에 KaTeX CDN 포함하여 LaTeX 수식 렌더링
- Google Drive에 교재.html, 교재.pdf, 해설.html, 해설.pdf 4개 파일 자동 저장
