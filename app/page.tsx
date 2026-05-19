'use client';

import { useState, useRef, useCallback } from 'react';
import type { GeneratedContent, ExportDocType, ExportFormat } from '@/types';

type Step = 'upload' | 'settings' | 'generating' | 'result';

export default function Home() {
  const [step, setStep] = useState<Step>('upload');
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [unitName, setUnitName] = useState('');
  const [content, setContent] = useState<GeneratedContent | null>(null);
  const [error, setError] = useState('');
  const [driveStatus, setDriveStatus] = useState('');
  const [driveLoading, setDriveLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((f: File) => {
    if (f.type !== 'application/pdf') { setError('PDF 파일만 업로드 가능합니다.'); return; }
    setFile(f);
    setError('');
    const name = f.name.replace(/\.[^.]+$/, '').replace(/_교재_?$/, '').replace(/_/g, ' ');
    if (!unitName) setUnitName(name);
    setStep('settings');
  }, [unitName]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const generate = async () => {
    if (!file) return;
    setStep('generating');
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('unitName', unitName);

      const res = await fetch('/api/generate', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setContent(data);
      setStep('result');
    } catch (e) {
      setError(e instanceof Error ? e.message : '오류가 발생했습니다.');
      setStep('settings');
    }
  };

  const download = async (docType: ExportDocType, format: ExportFormat) => {
    if (!content) return;
    const res = await fetch('/api/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, docType, format }),
    });
    if (!res.ok) { setError('다운로드 실패'); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${docType === 'workbook' ? '교재' : '해설'}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const uploadToDrive = async () => {
    if (!content) return;
    setDriveLoading(true);
    setDriveStatus('');
    try {
      const res = await fetch('/api/drive/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setDriveStatus(`Google Drive 저장 완료 (${data.uploaded.length}개 파일)`);
    } catch (e) {
      setDriveStatus(e instanceof Error ? e.message : 'Drive 업로드 실패');
    } finally {
      setDriveLoading(false);
    }
  };

  const reset = () => {
    setStep('upload');
    setFile(null);
    setUnitName('');
    setContent(null);
    setError('');
    setDriveStatus('');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-purple-100 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-seollem-500 to-seollem-700 text-white font-black px-4 py-2 rounded-xl text-lg tracking-tight">
            설렘수학
          </div>
          <div>
            <div className="font-bold text-gray-800 text-sm">심화교재 자동 생성기</div>
            <div className="text-xs text-seollem-500">원본 문제와 1:1 대응하는 유사문제를 자동으로 생성합니다</div>
          </div>
        </div>
        {step !== 'upload' && (
          <button onClick={reset} className="text-sm text-gray-500 hover:text-seollem-500 transition-colors">
            처음으로
          </button>
        )}
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {[
              { key: 'upload', label: 'PDF 업로드' },
              { key: 'settings', label: '단원 설정' },
              { key: 'generating', label: '생성 중' },
              { key: 'result', label: '완료' },
            ].map((s, i, arr) => {
              const steps = ['upload', 'settings', 'generating', 'result'];
              const current = steps.indexOf(step);
              const idx = steps.indexOf(s.key);
              const done = idx < current;
              const active = idx === current;
              return (
                <div key={s.key} className="flex items-center">
                  <div className={`flex items-center gap-1.5 text-sm font-medium ${active ? 'text-seollem-600' : done ? 'text-seollem-400' : 'text-gray-300'}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${active ? 'bg-seollem-500 text-white' : done ? 'bg-seollem-200 text-seollem-700' : 'bg-gray-100 text-gray-400'}`}>
                      {done ? '✓' : i + 1}
                    </div>
                    <span className="hidden sm:inline">{s.label}</span>
                  </div>
                  {i < arr.length - 1 && <div className={`w-8 h-px mx-2 ${done ? 'bg-seollem-300' : 'bg-gray-200'}`} />}
                </div>
              );
            })}
          </div>

          {/* Upload Step */}
          {step === 'upload' && (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all
                ${dragOver ? 'border-seollem-500 bg-seollem-50' : 'border-gray-200 bg-white hover:border-seollem-300 hover:bg-seollem-50'}`}
            >
              <div className="text-6xl mb-4">📄</div>
              <div className="text-xl font-bold text-gray-700 mb-2">PDF 교재를 업로드하세요</div>
              <div className="text-sm text-gray-400">드래그 앤 드롭 또는 클릭하여 선택</div>
              <div className="mt-4 text-xs text-gray-400 bg-gray-50 rounded-lg px-4 py-2 inline-block">
                왕문제·왕중왕문제가 포함된 심화교재 PDF
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </div>
          )}

          {/* Settings Step */}
          {step === 'settings' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-seollem-500 to-seollem-700 px-6 py-4 text-white">
                <div className="font-bold text-lg">단원 설정</div>
                <div className="text-sm text-seollem-200 mt-0.5">{file?.name}</div>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">단원명</label>
                  <input
                    value={unitName}
                    onChange={(e) => setUnitName(e.target.value)}
                    placeholder="예: 3-2 일차함수와 그래프"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-seollem-400"
                  />
                </div>

                <div className="bg-seollem-50 border border-seollem-100 rounded-xl px-4 py-3 text-sm text-seollem-700">
                  PDF에 있는 THINK1·THINK2 문제 수를 자동으로 파악하여 각각 1:1 유사문제를 생성합니다.
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>
                )}

                <button
                  onClick={generate}
                  disabled={!unitName.trim()}
                  className="w-full bg-gradient-to-r from-seollem-500 to-seollem-700 text-white font-bold py-4 rounded-xl text-base hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  AI 문제 생성 시작
                </button>
              </div>
            </div>
          )}

          {/* Generating Step */}
          {step === 'generating' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="absolute inset-0 rounded-full border-4 border-seollem-100" />
                <div className="absolute inset-0 rounded-full border-4 border-t-seollem-500 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center text-2xl">✨</div>
              </div>
              <div className="text-xl font-bold text-gray-800 mb-2">AI가 문제를 분석하고 있어요</div>
              <div className="text-sm text-gray-500 mb-1">{unitName} 심화교재의 문제를 파악하는 중...</div>
              <div className="text-xs text-gray-400">원본 문제 수를 자동 파악 후 1:1 유사문제 생성 (약 30~60초 소요)</div>
            </div>
          )}

          {/* Result Step */}
          {step === 'result' && content && (
            <div className="space-y-4">
              {/* Summary Card */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-seollem-500 to-seollem-700 px-6 py-4 text-white flex items-center justify-between">
                  <div>
                    <div className="font-bold text-lg">{content.unitName}</div>
                    <div className="text-seollem-200 text-sm">{content.grade} · 심화특강</div>
                  </div>
                  <div className="text-right text-sm">
                    <div className="bg-white/20 rounded-lg px-3 py-1">
                      THINK1 {content.think1Problems.length}문제 · THINK2 {content.think2Problems.length}문제
                    </div>
                  </div>
                </div>

                {/* Download Grid */}
                <div className="p-6">
                  <div className="text-sm font-bold text-gray-500 mb-4 uppercase tracking-wider">다운로드</div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { docType: 'workbook' as ExportDocType, format: 'html' as ExportFormat, label: '교재.html', icon: '🌐', color: 'bg-seollem-50 text-seollem-700 border-seollem-200 hover:bg-seollem-100' },
                      { docType: 'workbook' as ExportDocType, format: 'pdf' as ExportFormat, label: '교재.pdf', icon: '📕', color: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' },
                      { docType: 'solution' as ExportDocType, format: 'html' as ExportFormat, label: '해설.html', icon: '🌐', color: 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' },
                      { docType: 'solution' as ExportDocType, format: 'pdf' as ExportFormat, label: '해설.pdf', icon: '📗', color: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' },
                    ].map((btn) => (
                      <button
                        key={`${btn.docType}-${btn.format}`}
                        onClick={() => download(btn.docType, btn.format)}
                        className={`flex items-center gap-3 border rounded-xl px-4 py-3 text-sm font-bold transition-colors ${btn.color}`}
                      >
                        <span className="text-lg">{btn.icon}</span>
                        <span>{btn.label}</span>
                        <span className="ml-auto text-xs opacity-60">↓</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Google Drive Upload */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-gray-800 text-sm flex items-center gap-2">
                      <span>📁</span> Google Drive에 저장
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      설렘수학 &gt; {content.unitName} 폴더에 4개 파일 저장
                    </div>
                  </div>
                  <button
                    onClick={uploadToDrive}
                    disabled={driveLoading}
                    className="bg-seollem-500 text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-seollem-600 transition-colors disabled:opacity-50"
                  >
                    {driveLoading ? '업로드 중...' : 'Drive 저장'}
                  </button>
                </div>
                {driveStatus && (
                  <div className={`mt-3 text-sm px-3 py-2 rounded-lg ${driveStatus.includes('완료') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {driveStatus}
                  </div>
                )}
              </div>

              {/* Preview */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="font-bold text-gray-800">문제 미리보기</div>
                  <div className="text-xs text-gray-400">{content.think1Problems.length + content.think2Problems.length}문제 생성됨</div>
                </div>
                <div className="p-6 space-y-3 max-h-96 overflow-y-auto">
                  {[
                    ...content.think1Problems.map((p) => ({ ...p, label: 'THINK1', color: 'bg-seollem-100 text-seollem-700' })),
                    ...content.think2Problems.map((p) => ({ ...p, label: 'THINK2', color: 'bg-blue-100 text-blue-700' })),
                  ].map((p) => (
                    <div key={p.id} className="border border-gray-100 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${p.color}`}>{p.label}</span>
                        <span className="text-xs text-gray-400">{p.id}</span>
                      </div>
                      <div className="text-sm text-gray-700 line-clamp-3">{p.question}</div>
                    </div>
                  ))}
                </div>
              </div>

              <button onClick={reset} className="w-full text-sm text-gray-400 hover:text-seollem-500 py-2 transition-colors">
                새 교재 생성하기
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
