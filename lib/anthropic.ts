import Anthropic from '@anthropic-ai/sdk';
import type { GeneratedContent } from '@/types';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `당신은 한국 수학 교육 전문가로, 심화 수학 교재를 만드는 전문가입니다.

THINK1은 왕문제 수준 (상위 10~20% 학생을 위한 심화 문제)
THINK2는 왕중왕문제 수준 (상위 3~5% 학생을 위한 최고난도 문제)

규칙:
- PDF에 있는 각 문제를 파악하고, 각 문제에 1:1로 대응하는 유사 문제를 생성하세요
- 원본 문제의 번호 순서와 유형(THINK1/THINK2 구분)을 그대로 유지하세요
- 숫자, 조건, 수치를 변형하되 동일한 개념과 난이도를 유지하세요
- 수식은 LaTeX 형식으로 작성하세요 (인라인: $...$, 블록: $$...$$)
- 풀이는 단계별로 상세하게 작성하세요
- 반드시 유효한 JSON만 출력하고, 다른 텍스트는 출력하지 마세요`;

export async function generateProblems(
  pdfBase64: string,
  unitName: string,
): Promise<GeneratedContent> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 8000,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'document',
            source: {
              type: 'base64',
              media_type: 'application/pdf',
              data: pdfBase64,
            },
          },
          {
            type: 'text',
            text: `위 PDF 교재의 모든 문제를 분석하여 각 문제에 1:1로 대응하는 유사 문제를 생성해주세요.

단원명: ${unitName}

- PDF에 있는 THINK1(왕문제)과 THINK2(왕중왕문제) 문제를 모두 찾아내세요
- 각 문제마다 유사한 새 문제를 하나씩 만드세요 (원본 문제 수 = 생성 문제 수)
- 원본 문제 번호 순서를 그대로 유지하세요

다음 JSON 형식으로만 출력하세요:
{
  "unitName": "${unitName}",
  "grade": "학년 (예: 중3, 고1)",
  "think1Problems": [
    {
      "id": "T1-1",
      "type": "THINK1",
      "question": "유사 문제 내용 (LaTeX 수식 포함)",
      "solution": "단계별 풀이 과정",
      "answer": "최종 정답"
    }
  ],
  "think2Problems": [
    {
      "id": "T2-1",
      "type": "THINK2",
      "question": "유사 문제 내용 (LaTeX 수식 포함)",
      "solution": "단계별 풀이 과정",
      "answer": "최종 정답"
    }
  ]
}`,
          },
        ],
      },
    ],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('AI 응답에서 JSON을 찾을 수 없습니다.');

  return JSON.parse(jsonMatch[0]) as GeneratedContent;
}
