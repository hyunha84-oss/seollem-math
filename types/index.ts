export interface Problem {
  id: string;
  type: 'THINK1' | 'THINK2';
  question: string;
  solution: string;
  answer: string;
}

export interface GeneratedContent {
  unitName: string;
  grade: string;
  think1Problems: Problem[];
  think2Problems: Problem[];
}

export interface GenerateRequest {
  think1Count: number;
  think2Count: number;
  unitName: string;
}

export type ExportDocType = 'workbook' | 'solution';
export type ExportFormat = 'html' | 'pdf';
