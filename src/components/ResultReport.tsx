import React, { useState } from 'react';
import { Award, CheckCircle2, Home, RotateCcw, XCircle } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, evaluateScore } from '../engine/categories';
import type { CategoryId, Question } from '../types/bilsem';
import { VisualRenderer } from './visuals/VisualRenderer';

interface ResultReportProps {
  title: string;
  questions: Question[];
  answers: (number | null)[];
  durationSec: number;
  onRestartSimilar: () => void;
  onGoHome: () => void;
}

export const ResultReport: React.FC<ResultReportProps> = ({
  title,
  questions,
  answers,
  durationSec,
  onRestartSimilar,
  onGoHome,
}) => {
  const [onlyWrong, setOnlyWrong] = useState(false);

  const total = questions.length;
  const correctCount = questions.reduce(
    (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
    0
  );
  const blankCount = answers.filter((a) => a === null).length;
  const wrongCount = total - correctCount - blankCount;
  const score = Math.round((correctCount / total) * 100);
  const evalMeta = evaluateScore(score);

  const byCat: Record<CategoryId, { correct: number; total: number }> = {
    pattern: { correct: 0, total: 0 },
    spatial: { correct: 0, total: 0 },
    numerical: { correct: 0, total: 0 },
    verbal: { correct: 0, total: 0 },
    attention: { correct: 0, total: 0 },
  };
  questions.forEach((q, idx) => {
    byCat[q.category].total += 1;
    if (answers[idx] === q.correctIndex) byCat[q.category].correct += 1;
  });

  const mins = Math.floor(durationSec / 60);
  const secs = durationSec % 60;

  const reviewItems = questions
    .map((q, idx) => ({ q, idx, ans: answers[idx] }))
    .filter((item) => (!onlyWrong ? true : item.ans !== item.q.correctIndex));

  return (
    <div className="animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Score Summary Card */}
      <section className="card" style={{ padding: '28px 24px', textAlign: 'center' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 16px',
            borderRadius: 999,
            background: evalMeta.bg,
            color: evalMeta.color,
            fontWeight: 800,
            fontSize: '0.95rem',
            marginBottom: 10,
          }}
        >
          <Award size={18} />
          {evalMeta.label}
        </div>
        <h1 style={{ margin: '0 0 6px', fontSize: '2rem' }}>{title} — Karne</h1>
        <p style={{ margin: '0 auto 22px', maxWidth: 580, color: 'var(--ink-soft)', fontWeight: 700 }}>
          {evalMeta.message}
        </p>

        {/* Big Stats Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: 12,
            maxWidth: 720,
            margin: '0 auto 22px',
          }}
        >
          <div style={{ padding: 14, borderRadius: 16, background: '#EFF6FF', border: '2px solid #BFDBFE' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#1E40AF' }}>PUAN</div>
            <div className="font-display" style={{ fontSize: '2rem', fontWeight: 700, color: '#1D6FE2' }}>
              {score} / 100
            </div>
          </div>
          <div style={{ padding: 14, borderRadius: 16, background: '#ECFDF5', border: '2px solid #A7F3D0' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#065F46' }}>DOĞRU</div>
            <div className="font-display" style={{ fontSize: '2rem', fontWeight: 700, color: '#059669' }}>
              {correctCount}
            </div>
          </div>
          <div style={{ padding: 14, borderRadius: 16, background: '#FEF2F2', border: '2px solid #FECACA' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#991B1B' }}>YANLIŞ / BOŞ</div>
            <div className="font-display" style={{ fontSize: '2rem', fontWeight: 700, color: '#DC2626' }}>
              {wrongCount} / {blankCount}
            </div>
          </div>
          <div style={{ padding: 14, borderRadius: 16, background: '#FFF7ED', border: '2px solid #FED7AA' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#9A3412' }}>SÜRE</div>
            <div className="font-display" style={{ fontSize: '2rem', fontWeight: 700, color: '#EA580C' }}>
              {mins}dk {secs}sn
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div
          style={{
            maxWidth: 680,
            margin: '0 auto 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            textAlign: 'left',
          }}
        >
          {CATEGORIES.filter((c) => byCat[c.id].total > 0).map((cat) => {
            const stat = byCat[cat.id];
            const pct = Math.round((stat.correct / stat.total) * 100);
            return (
              <div key={cat.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.9rem', marginBottom: 4 }}>
                  <span>
                    {cat.emoji} {cat.title}
                  </span>
                  <span style={{ color: cat.accent }}>
                    {stat.correct} / {stat.total} (%{pct})
                  </span>
                </div>
                <div style={{ height: 11, borderRadius: 999, background: '#F1F5F9', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: cat.accent,
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={onRestartSimilar}>
            <RotateCcw size={18} /> Yeni Benzer Sorularla Tekrar Çöz
          </button>
          <button type="button" className="btn btn-secondary" onClick={onGoHome}>
            <Home size={18} /> Ana Sayfaya Dön
          </button>
        </div>
      </section>

      {/* Detailed Solutions Review */}
      <section>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Soru Bazlı Çözüm İncelemesi</h2>
          <div className="pill-group">
            <button type="button" className={`pill ${!onlyWrong ? 'active' : ''}`} onClick={() => setOnlyWrong(false)}>
              Tümü ({total})
            </button>
            <button type="button" className={`pill ${onlyWrong ? 'active' : ''}`} onClick={() => setOnlyWrong(true)}>
              Yanlış & Boşlar ({wrongCount + blankCount})
            </button>
          </div>
        </div>

        {reviewItems.length === 0 ? (
          <div className="card" style={{ padding: 26, textAlign: 'center', fontWeight: 800, color: '#059669' }}>
            🎉 Tüm soruları doğru yanıtladın! İncelenecek yanlış soru yok.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {reviewItems.map(({ q, idx, ans }) => {
              const isRight = ans === q.correctIndex;
              const cat = CATEGORY_MAP[q.category];
              return (
                <div
                  key={q.id}
                  className="card"
                  style={{
                    padding: '18px 20px',
                    borderColor: isRight ? '#A7F3D0' : '#FECACA',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      marginBottom: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ fontWeight: 800, color: cat.accent, fontSize: '0.86rem' }}>
                      {cat.emoji} Soru {idx + 1} • {q.subType}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontWeight: 800,
                        fontSize: '0.86rem',
                        color: isRight ? '#059669' : '#DC2626',
                      }}
                    >
                      {isRight ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
                      {isRight
                        ? `Doğru (${q.options[q.correctIndex].id})`
                        : ans === null
                        ? `Boş — Doğru Cevap: ${q.options[q.correctIndex].id}`
                        : `Senin Cevabın: ${q.options[ans].id} • Doğru: ${q.options[q.correctIndex].id}`}
                    </span>
                  </div>

                  <div style={{ fontWeight: 800, fontSize: '1.02rem', marginBottom: 12 }}>{q.prompt}</div>

                  {q.visual.type !== 'none' && (
                    <div
                      style={{
                        padding: 14,
                        background: '#FAF8F4',
                        borderRadius: 14,
                        marginBottom: 12,
                        display: 'flex',
                        justifyContent: 'center',
                        overflowX: 'auto',
                      }}
                    >
                      <VisualRenderer spec={q.visual} />
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8, marginBottom: 12 }}>
                    {q.options.map((opt, oIdx) => {
                      const isCorrectOpt = oIdx === q.correctIndex;
                      const isUserWrong = ans === oIdx && !isCorrectOpt;
                      return (
                        <div
                          key={opt.id}
                          style={{
                            padding: '10px 8px',
                            borderRadius: 12,
                            border: `2px solid ${isCorrectOpt ? '#10B981' : isUserWrong ? '#EF4444' : '#E2E8F0'}`,
                            background: isCorrectOpt ? '#ECFDF5' : isUserWrong ? '#FEF2F2' : '#FFFFFF',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <strong style={{ fontSize: '0.82rem' }}>{opt.id})</strong>
                          <VisualRenderer spec={opt.visual} compact />
                        </div>
                      );
                    })}
                  </div>

                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: '#F8FAFC',
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      color: 'var(--ink-soft)',
                    }}
                  >
                    💡 <strong>Çözüm:</strong> {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
