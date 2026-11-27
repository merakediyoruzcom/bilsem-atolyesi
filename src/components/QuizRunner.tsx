import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  RefreshCw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { CATEGORY_MAP, DIFFICULTY_META } from '../engine/categories';
import { generateSingleQuestion } from '../engine';
import type { Question } from '../types/bilsem';
import { speakTurkish, stopSpeaking } from '../utils/storage';
import { VisualRenderer } from './visuals/VisualRenderer';

interface QuizRunnerProps {
  title: string;
  mode: 'deneme' | 'kategori' | 'gunluk';
  initialQuestions: Question[];
  onExit: () => void;
  onComplete: (questions: Question[], answers: (number | null)[], durationSec: number) => void;
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  title,
  mode,
  initialQuestions,
  onExit,
  onComplete,
}) => {
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [answers, setAnswers] = useState<(number | null)[]>(() => initialQuestions.map(() => null));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [timerEnabled, setTimerEnabled] = useState(mode === 'deneme');
  const [elapsedSec, setElapsedSec] = useState(0);

  const isPractice = mode !== 'deneme';
  const currentQ = questions[currentIdx];
  const chosenOption = answers[currentIdx];
  const isAnswered = chosenOption !== null;

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => {
      window.clearInterval(id);
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    setShowHint(false);
    stopSpeaking();
  }, [currentIdx, currentQ.id]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && currentIdx < questions.length - 1) {
        setCurrentIdx((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIdx > 0) {
        setCurrentIdx((i) => i - 1);
      } else {
        const keyMap: Record<string, number> = {
          a: 0,
          A: 0,
          '1': 0,
          b: 1,
          B: 1,
          '2': 1,
          c: 2,
          C: 2,
          '3': 2,
          d: 3,
          D: 3,
          '4': 3,
        };
        if (e.key in keyMap) {
          handleSelectOption(keyMap[e.key]);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleSelectOption = (optIdx: number) => {
    if (isPractice && isAnswered) return; // Lock in practice mode once revealed
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIdx] = optIdx;
      return next;
    });
  };

  const handleReplaceWithSimilar = () => {
    const fresh = generateSingleQuestion(currentQ.category, currentQ.difficulty);
    setQuestions((prev) => {
      const copy = [...prev];
      copy[currentIdx] = fresh;
      return copy;
    });
    setAnswers((prev) => {
      const copy = [...prev];
      copy[currentIdx] = null;
      return copy;
    });
    setShowHint(false);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const catMeta = CATEGORY_MAP[currentQ.category];
  const diffMeta = DIFFICULTY_META[currentQ.difficulty];
  const answeredCount = answers.filter((a) => a !== null).length;

  // Determine whether options look best in 4 columns (compact items) or 2 columns
  const preferFourCols = !['wordReflection', 'shapeStrip', 'layerOrderList', 'concentricCircles'].includes(
    currentQ.options[0].visual.type
  );

  return (
    <div className="animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Top Status Bar */}
      <div
        className="card"
        style={{
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={onExit} style={{ padding: '7px 12px', fontSize: '0.88rem' }}>
            <ArrowLeft size={16} /> Çık
          </button>
          <div>
            <div className="font-display" style={{ fontWeight: 700, fontSize: '1.08rem' }}>
              {title}
            </div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
              Soru {currentIdx + 1} / {questions.length} • Cevaplanan: {answeredCount}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setTimerEnabled((t) => !t)}
            title="Süreyi göster/gizle"
            style={{ padding: '7px 12px', fontSize: '0.85rem' }}
          >
            <Clock size={16} color={timerEnabled ? '#1D6FE2' : '#94A3B8'} />
            <span>{timerEnabled ? formatTime(elapsedSec) : 'Süre Gizli'}</span>
          </button>

          <button
            type="button"
            className="btn btn-success"
            onClick={() => onComplete(questions, answers, elapsedSec)}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            {mode === 'deneme' ? 'Sınavı Bitir' : 'Sonucu Gör'}
          </button>
        </div>
      </div>

      {/* Question Number Strip */}
      <div className="q-strip">
        {questions.map((q, idx) => {
          const ans = answers[idx];
          let cls = 'q-dot';
          if (idx === currentIdx) cls += ' current';
          else if (ans !== null) {
            if (isPractice) {
              cls += ans === q.correctIndex ? ' correct' : ' wrong';
            } else {
              cls += ' answered';
            }
          }
          return (
            <button key={q.id} type="button" className={cls} onClick={() => setCurrentIdx(idx)}>
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Main Question Card */}
      <div className="card" style={{ padding: '22px 24px' }}>
        {/* Tags + Voice & Similar Question Controls */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            marginBottom: 14,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span
              style={{
                background: catMeta.bgSoft,
                color: catMeta.accent,
                border: `1.5px solid ${catMeta.borderColor}`,
                padding: '4px 11px',
                borderRadius: 999,
                fontSize: '0.8rem',
                fontWeight: 800,
              }}
            >
              {catMeta.emoji} {catMeta.shortTitle} • {currentQ.subType}
            </span>
            <span
              style={{
                background: diffMeta.bg,
                color: diffMeta.color,
                padding: '4px 10px',
                borderRadius: 999,
                fontSize: '0.78rem',
                fontWeight: 800,
              }}
            >
              {diffMeta.mascot} {diffMeta.label}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => speakTurkish(currentQ.prompt)}
              style={{ padding: '6px 12px', fontSize: '0.84rem' }}
            >
              <Volume2 size={16} color="#1D6FE2" />
              Sesli Oku
            </button>

            {isPractice && (
              <>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowHint((h) => !h)}
                  style={{ padding: '6px 12px', fontSize: '0.84rem' }}
                >
                  <Lightbulb size={16} color="#D97706" />
                  İpucu
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleReplaceWithSimilar}
                  title="Aynı kategoriden yeni soru üret"
                  style={{ padding: '6px 12px', fontSize: '0.84rem' }}
                >
                  <RefreshCw size={15} color="#10B981" />
                  Benzer Yeni Soru
                </button>
              </>
            )}
          </div>
        </div>

        {/* Prompt Text */}
        <h2
          style={{
            margin: '0 0 18px',
            fontSize: 'clamp(1.12rem, 2.2vw, 1.38rem)',
            lineHeight: 1.4,
            color: 'var(--ink)',
            textAlign: 'center',
          }}
        >
          {currentIdx + 1}. {currentQ.prompt}
        </h2>

        {/* Visual Stage */}
        {currentQ.visual.type !== 'none' && (
          <div className="question-stage">
            <VisualRenderer spec={currentQ.visual} />
          </div>
        )}

        {/* Hint Box */}
        {isPractice && showHint && !isAnswered && (
          <div
            className="animate-pop"
            style={{
              marginBottom: 18,
              padding: '12px 16px',
              borderRadius: 14,
              background: '#FFFBEB',
              border: '2px solid #FCD34D',
              color: '#92400E',
              fontWeight: 700,
              fontSize: '0.94rem',
            }}
          >
            💡 <strong>İpucu:</strong> {currentQ.hint}
          </div>
        )}

        {/* 4 Answer Options */}
        <div className={`options-grid ${preferFourCols ? 'four-col' : ''}`}>
          {currentQ.options.map((opt, idx) => {
            let cls = 'option-card';
            if (isPractice && isAnswered) {
              if (idx === currentQ.correctIndex) cls += ' correct';
              else if (idx === chosenOption) cls += ' wrong';
            } else if (chosenOption === idx) {
              cls += ' selected';
            }

            return (
              <button
                key={opt.id}
                type="button"
                className={cls}
                onClick={() => handleSelectOption(idx)}
                disabled={isPractice && isAnswered}
              >
                <span className="option-letter">{opt.id}</span>
                <div style={{ marginTop: 10 }}>
                  <VisualRenderer spec={opt.visual} compact />
                </div>
              </button>
            );
          })}
        </div>

        {/* Instant Practice Explanation */}
        {isPractice && isAnswered && (
          <div
            className="animate-pop"
            style={{
              marginTop: 20,
              padding: '16px 18px',
              borderRadius: 16,
              background: chosenOption === currentQ.correctIndex ? '#ECFDF5' : '#FEF2F2',
              border: `2px solid ${chosenOption === currentQ.correctIndex ? '#6EE7B7' : '#FCA5A5'}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              {chosenOption === currentQ.correctIndex ? (
                <>
                  <CheckCircle2 size={22} color="#059669" />
                  <strong style={{ color: '#065F46', fontSize: '1.05rem' }}>
                    Harika! Doğru Cevap ({currentQ.options[currentQ.correctIndex].id})
                  </strong>
                </>
              ) : (
                <>
                  <XCircle size={22} color="#DC2626" />
                  <strong style={{ color: '#991B1B', fontSize: '1.05rem' }}>
                    Doğru Cevap: {currentQ.options[currentQ.correctIndex].id} Şıkkı
                  </strong>
                </>
              )}
            </div>
            <p style={{ margin: '0 0 8px', color: 'var(--ink)', fontWeight: 700, lineHeight: 1.5 }}>
              {currentQ.explanation}
            </p>
            <div style={{ fontSize: '0.86rem', color: 'var(--ink-soft)', fontWeight: 700 }}>
              👨‍👩‍👧 <strong>Veli Notu:</strong> {currentQ.parentTip}
            </div>
          </div>
        )}

        {/* Bottom Prev / Next Navigation */}
        <div
          style={{
            marginTop: 22,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <button
            type="button"
            className="btn btn-secondary"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft size={18} /> Önceki Soru
          </button>

          {currentIdx < questions.length - 1 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
            >
              Sonraki Soru <ArrowRight size={18} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-success"
              onClick={() => onComplete(questions, answers, elapsedSec)}
            >
              Testi Tamamla & Karneyi Gör →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
