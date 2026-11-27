import React, { useState } from 'react';
import { ArrowLeft, Printer, RefreshCw } from 'lucide-react';
import { DIFFICULTY_META } from '../engine/categories';
import { generateMockExam, generateSingleQuestion } from '../engine';
import type { Difficulty, GradeLevel, Question } from '../types/bilsem';
import { VisualRenderer } from './visuals/VisualRenderer';

interface PrintWorksheetProps {
  difficulty: Difficulty;
  grade: GradeLevel;
  onBack: () => void;
}

export const PrintWorksheet: React.FC<PrintWorksheetProps> = ({ difficulty, grade, onBack }) => {
  const [count, setCount] = useState<12 | 20>(12);
  const [showKey, setShowKey] = useState(true);
  const [questions, setQuestions] = useState<Question[]>(() => generateMockExam(difficulty, grade, 12));

  const handleRegenerateAll = (newCount = count) => {
    setCount(newCount);
    setQuestions(generateMockExam(difficulty, grade, newCount));
  };

  const handleReplaceOne = (idx: number) => {
    setQuestions((prev) => {
      const next = [...prev];
      next[idx] = generateSingleQuestion(prev[idx].category, prev[idx].difficulty);
      return next;
    });
  };

  const gradeText = grade === 'karma' ? '1-2-3. Sınıf Karma' : `${grade}. Sınıf`;

  return (
    <div className="animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Toolbar (hidden in print) */}
      <div
        className="card no-print"
        style={{
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={onBack} style={{ padding: '7px 12px', fontSize: '0.88rem' }}>
            <ArrowLeft size={16} /> Geri
          </button>
          <div className="pill-group">
            {([12, 20] as const).map((c) => (
              <button
                key={c}
                type="button"
                className={`pill ${count === c ? 'active' : ''}`}
                onClick={() => handleRegenerateAll(c)}
                style={{ padding: '6px 12px', fontSize: '0.86rem' }}
              >
                {c} Soru
              </button>
            ))}
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={showKey} onChange={(e) => setShowKey(e.target.checked)} />
            Cevap Anahtarı Ekle
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={() => handleRegenerateAll(count)}>
            <RefreshCw size={16} /> Tüm Soruları Yenile
          </button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={16} /> Yazdır / PDF Kaydet
          </button>
        </div>
      </div>

      {/* Printable Sheet */}
      <div className="card print-sheet" style={{ padding: '26px 28px', background: '#FFFFFF' }}>
        {/* Worksheet Header */}
        <header
          style={{
            borderBottom: '3px solid #F97316',
            paddingBottom: 14,
            marginBottom: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div className="font-display" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#162447' }}>
              BİLSEM HAZIRLIK ÇALIŞMA KAĞIDI
            </div>
            <div style={{ fontWeight: 700, color: '#4B587C', fontSize: '0.92rem' }}>
              {gradeText} • {DIFFICULTY_META[difficulty].label} Seviye • {count} Özgün Soru
            </div>
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#475569', textAlign: 'right' }}>
            <div>Adı Soyadı: ............................................</div>
            <div style={{ marginTop: 4 }}>Tarih: ....../....../2026 &nbsp;&nbsp; Puan: ....... / 100</div>
          </div>
        </header>

        {/* Questions Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: 16 }}>
          {questions.map((q, idx) => (
            <article
              key={q.id}
              className="print-question-card"
              style={{
                border: '1.5px solid #CBD5E1',
                borderRadius: 14,
                padding: '14px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                background: '#FFFFFF',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ fontWeight: 800, fontSize: '0.95rem', lineHeight: 1.4 }}>
                  <span
                    style={{
                      display: 'inline-grid',
                      placeItems: 'center',
                      width: 24,
                      height: 24,
                      borderRadius: 8,
                      background: '#F97316',
                      color: '#fff',
                      fontSize: '0.82rem',
                      marginRight: 6,
                    }}
                  >
                    {idx + 1}
                  </span>
                  {q.prompt}
                </div>
                <button
                  type="button"
                  className="btn-ghost no-print"
                  title="Bu soruyu değiştir"
                  onClick={() => handleReplaceOne(idx)}
                  style={{ border: 'none', borderRadius: 8, padding: 5 }}
                >
                  <RefreshCw size={14} />
                </button>
              </div>

              {q.visual.type !== 'none' && (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '6px 0' }}>
                  <VisualRenderer spec={q.visual} compact />
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
                {q.options.map((opt) => (
                  <div
                    key={opt.id}
                    style={{
                      border: '1px solid #E2E8F0',
                      borderRadius: 10,
                      padding: '6px 4px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 3,
                    }}
                  >
                    <strong style={{ fontSize: '0.78rem', color: '#475569' }}>{opt.id})</strong>
                    <VisualRenderer spec={opt.visual} compact />
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        {/* Printable Answer Key */}
        {showKey && (
          <section className="print-answer-key" style={{ marginTop: 28, paddingTop: 18, borderTop: '2px dashed #CBD5E1' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '1.2rem' }}>CEVAP ANAHTARI VE KISA AÇIKLAMALAR</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 8 }}>
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 10,
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    fontSize: '0.84rem',
                    lineHeight: 1.4,
                  }}
                >
                  <strong style={{ color: '#1D6FE2' }}>
                    {idx + 1}. {q.options[q.correctIndex].id}
                  </strong>{' '}
                  — {q.explanation}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
