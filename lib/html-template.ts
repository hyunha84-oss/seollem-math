import type { GeneratedContent, ExportDocType } from '@/types';

const BASE_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    font-family: 'Noto Sans KR', sans-serif;
    background: #f5f5f5;
    color: #1a1a2e;
  }

  .page {
    width: 210mm;
    min-height: 297mm;
    margin: 0 auto;
    background: white;
    padding: 15mm 18mm;
    box-shadow: 0 4px 20px rgba(0,0,0,0.12);
  }

  /* HEADER */
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 3px solid #7C3AED;
    padding-bottom: 10px;
    margin-bottom: 20px;
  }
  .logo-area { display: flex; align-items: center; gap: 10px; }
  .logo-badge {
    background: linear-gradient(135deg, #7C3AED, #5B21B6);
    color: white;
    font-size: 18px;
    font-weight: 900;
    padding: 6px 14px;
    border-radius: 8px;
    letter-spacing: -0.5px;
  }
  .logo-sub {
    font-size: 12px;
    color: #7C3AED;
    font-weight: 700;
    letter-spacing: 1px;
  }
  .header-right { text-align: right; }
  .unit-label { font-size: 11px; color: #888; }
  .unit-name { font-size: 16px; font-weight: 700; color: #1a1a2e; }
  .grade-badge {
    display: inline-block;
    background: #F3F0FF;
    color: #7C3AED;
    font-size: 11px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 20px;
    margin-top: 3px;
  }

  /* SECTION HEADER */
  .section-header {
    display: flex;
    align-items: center;
    gap: 0;
    margin: 24px 0 16px;
    border-radius: 10px;
    overflow: hidden;
  }
  .think-badge {
    display: flex;
    align-items: center;
    padding: 10px 16px;
    font-weight: 900;
    font-size: 18px;
    letter-spacing: 2px;
    color: white;
  }
  .think1 .think-badge { background: linear-gradient(135deg, #7C3AED, #5B21B6); }
  .think2 .think-badge { background: linear-gradient(135deg, #2563EB, #1D4ED8); }
  .think-num {
    font-size: 28px;
    font-weight: 900;
    margin-left: 4px;
  }
  .think-title {
    flex: 1;
    padding: 10px 18px;
    font-size: 14px;
    font-weight: 700;
    color: white;
  }
  .think1 .think-title { background: #6D28D9; }
  .think2 .think-title { background: #1D4ED8; }

  /* PROBLEMS */
  .problem-item {
    border: 1.5px solid #E5E7EB;
    border-radius: 10px;
    margin-bottom: 16px;
    overflow: hidden;
  }
  .problem-number {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 14px;
    background: #F9FAFB;
    border-bottom: 1px solid #E5E7EB;
  }
  .num-circle {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 900;
    font-size: 13px;
    color: white;
    flex-shrink: 0;
  }
  .think1-section .num-circle { background: #7C3AED; }
  .think2-section .num-circle { background: #2563EB; }
  .problem-body {
    padding: 14px 16px;
    font-size: 14px;
    line-height: 1.8;
  }

  /* SOLUTION STYLES */
  .solution-box {
    margin-top: 10px;
    padding: 12px 14px;
    background: #F0FDF4;
    border-left: 4px solid #16A34A;
    border-radius: 0 8px 8px 0;
    font-size: 13px;
    line-height: 1.8;
  }
  .solution-label {
    font-size: 11px;
    font-weight: 700;
    color: #16A34A;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 6px;
  }
  .answer-box {
    margin-top: 8px;
    padding: 8px 14px;
    background: #FFF7ED;
    border-left: 4px solid #EA580C;
    border-radius: 0 8px 8px 0;
    font-weight: 700;
    font-size: 14px;
    color: #C2410C;
  }
  .answer-label {
    font-size: 11px;
    font-weight: 700;
    color: #EA580C;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 4px;
  }

  /* ANSWER GRID (workbook only) */
  .answer-grid {
    margin-top: 24px;
    border-top: 2px dashed #E5E7EB;
    padding-top: 16px;
  }
  .answer-grid-title {
    font-size: 13px;
    font-weight: 700;
    color: #6B7280;
    margin-bottom: 10px;
  }
  .answer-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    font-size: 13px;
  }
  .answer-chip {
    background: #F3F4F6;
    border-radius: 6px;
    padding: 4px 12px;
    color: #374151;
  }
  .answer-chip span { font-weight: 700; color: #7C3AED; }

  /* FOOTER */
  .footer {
    margin-top: 20px;
    border-top: 1px solid #E5E7EB;
    padding-top: 10px;
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    color: #9CA3AF;
  }

  /* PRINT */
  @media print {
    body { background: white; }
    .page { box-shadow: none; margin: 0; padding: 15mm 18mm; }
    @page { size: A4; margin: 0; }
  }
`;

const KATEX_CDN = `
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/katex.min.css">
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/contrib/auto-render.min.js"
    onload="renderMathInElement(document.body, {
      delimiters: [
        {left: '$$', right: '$$', display: true},
        {left: '$', right: '$', display: false},
        {left: '\\\\(', right: '\\\\)', display: false},
        {left: '\\\\[', right: '\\\\]', display: true}
      ]
    });"></script>
`;

function problemsHtml(problems: GeneratedContent['think1Problems'], type: 'THINK1' | 'THINK2', showSolution: boolean) {
  const sectionClass = type === 'THINK1' ? 'think1-section' : 'think2-section';
  return problems.map((p, i) => `
    <div class="problem-item ${sectionClass}">
      <div class="problem-number">
        <div class="num-circle">${i + 1}</div>
        <span style="font-size:11px;color:#6B7280;font-weight:600;">${p.id}</span>
      </div>
      <div class="problem-body">
        ${p.question}
        ${showSolution ? `
          <div class="solution-box">
            <div class="solution-label">풀 이</div>
            ${p.solution}
          </div>
          <div class="answer-box">
            <div class="answer-label">정 답</div>
            ${p.answer}
          </div>
        ` : ''}
      </div>
    </div>
  `).join('');
}

export function generateHtml(content: GeneratedContent, docType: ExportDocType): string {
  const showSolution = docType === 'solution';
  const docTitle = showSolution ? '해설집' : '심화교재';

  const think1Html = problemsHtml(content.think1Problems, 'THINK1', showSolution);
  const think2Html = problemsHtml(content.think2Problems, 'THINK2', showSolution);

  const answerGrid = !showSolution ? `
    <div class="answer-grid">
      <div class="answer-grid-title">◆ 정답</div>
      <div class="answer-row">
        ${content.think1Problems.map((p, i) => `
          <div class="answer-chip">THINK1 ${i + 1} <span>${p.answer}</span></div>
        `).join('')}
        ${content.think2Problems.map((p, i) => `
          <div class="answer-chip">THINK2 ${i + 1} <span>${p.answer}</span></div>
        `).join('')}
      </div>
    </div>
  ` : '';

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>설렘수학 ${content.unitName} ${docTitle}</title>
  ${KATEX_CDN}
  <style>${BASE_STYLES}</style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div class="logo-area">
        <div class="logo-badge">설렘수학</div>
        <div class="logo-sub">SEOLLEM MATH</div>
      </div>
      <div class="header-right">
        <div class="unit-label">심화특강 ${docTitle}</div>
        <div class="unit-name">${content.unitName}</div>
        <div class="grade-badge">${content.grade}</div>
      </div>
    </div>

    <div class="section-header think1">
      <div class="think-badge">THINK<span class="think-num">1</span></div>
      <div class="think-title">왕문제</div>
    </div>
    ${think1Html}

    <div class="section-header think2">
      <div class="think-badge">THINK<span class="think-num">2</span></div>
      <div class="think-title">왕중왕문제</div>
    </div>
    ${think2Html}

    ${answerGrid}

    <div class="footer">
      <span>설렘수학 심화특강 | ${content.unitName}</span>
      <span>${content.grade} · ${docTitle}</span>
    </div>
  </div>
</body>
</html>`;
}
