import React from 'react';
import { BookOpen, ClipboardCheck, Printer, Sparkles, Zap } from 'lucide-react';
import { CATEGORIES, DIFFICULTY_META } from '../engine/categories';
import type { CategoryId, Difficulty, GradeLevel } from '../types/bilsem';

interface HomeDashboardProps {
  grade: GradeLevel;
  difficulty: Difficulty;
  questionCount: number;
  onGradeChange: (g: GradeLevel) => void;
  onDifficultyChange: (d: Difficulty) => void;
  onQuestionCountChange: (c: number) => void;
  onStartExam: () => void;
  onStartDaily: () => void;
  onStartCategory: (cat: CategoryId) => void;
  onOpenPrint: () => void;
  totalSolvedCount: number;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  grade,
  difficulty,
  questionCount,
  onGradeChange,
  onDifficultyChange,
  onQuestionCountChange,
  onStartExam,
  onStartDaily,
  onStartCategory,
  onOpenPrint,
  totalSolvedCount,
}) => {
  const grades: { value: GradeLevel; label: string }[] = [
    { value: 1, label: '1. Sınıf' },
    { value: 2, label: '2. Sınıf' },
    { value: 3, label: '3. Sınıf' },
    { value: 'karma', label: 'Karışık' },
  ];

  const diffs: Difficulty[] = ['kolay', 'orta', 'zor'];

  return (
    <div className="animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Hero Banner */}
      <section
        className="card"
        style={{
          padding: '28px 26px',
          background: 'linear-gradient(135deg, #ffffff 0%, #fff8f0 55%, #eff6ff 100%)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ maxWidth: 640 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#FFEDD5',
                color: '#C2410C',
                fontWeight: 800,
                fontSize: '0.82rem',
                padding: '5px 12px',
                borderRadius: 999,
                marginBottom: 12,
              }}
            >
              <Sparkles size={14} />
              Sonsuz Özgün Görsel Soru Motoru • 1-2-3. Sınıf
            </div>
            <h1 style={{ margin: '0 0 10px', fontSize: 'clamp(1.75rem, 3.2vw, 2.35rem)', lineHeight: 1.15 }}>
              Hem BİLSEM’e Hem Düşünmeye Hazırlar
            </h1>
            <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: '1.02rem', lineHeight: 1.55, fontWeight: 600 }}>
              Örüntü, matris, ayna simetrisi, küp açınımı, terazi, sudoku, şifreleme, Stroop dikkati ve dişli
              çarklar… Her tıklamada <strong>sıfırdan üretilen özgün görsel sorularla</strong> sakin, sesli okuma
              destekli ve çocuk dostu çalışma ortamı.
            </p>
          </div>

          {totalSolvedCount > 0 && (
            <div
              style={{
                background: '#FFFFFF',
                border: '2px solid #BFDBFE',
                borderRadius: 16,
                padding: '12px 18px',
                textAlign: 'center',
                minWidth: 140,
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748B' }}>ÇÖZÜLEN SORU</div>
              <div className="font-display" style={{ fontSize: '1.9rem', fontWeight: 700, color: '#1D6FE2' }}>
                {totalSolvedCount}
              </div>
            </div>
          )}
        </div>

        {/* Grade & Difficulty Controls */}
        <div
          style={{
            marginTop: 22,
            paddingTop: 18,
            borderTop: '1.5px dashed var(--border-strong)',
            display: 'flex',
            gap: 18,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--ink-soft)' }}>Sınıf:</span>
            <div className="pill-group" role="group" aria-label="Sınıf seçimi">
              {grades.map((g) => (
                <button
                  key={String(g.value)}
                  type="button"
                  className={`pill ${grade === g.value ? 'active' : ''}`}
                  onClick={() => onGradeChange(g.value)}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--ink-soft)' }}>Zorluk:</span>
            <div className="pill-group" role="group" aria-label="Zorluk seçimi">
              {diffs.map((d) => {
                const meta = DIFFICULTY_META[d];
                return (
                  <button
                    key={d}
                    type="button"
                    className={`pill ${difficulty === d ? 'active' : ''}`}
                    onClick={() => onDifficultyChange(d)}
                  >
                    <span>{meta.mascot}</span>
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Action Modes */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
          gap: 16,
        }}
      >
        {/* Mock Exam */}
        <div
          className="card card-interactive"
          style={{
            padding: 22,
            borderColor: '#93C5FD',
            background: 'linear-gradient(180deg, #FFFFFF 0%, #F0F7FF 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: '#DBEAFE',
                  color: '#1D6FE2',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <ClipboardCheck size={22} />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.22rem' }}>BİLSEM Deneme Sınavı</h2>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#2563EB' }}>
                  20 Soru • 5 Puan/Soru • 70+ Başarılı
                </div>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-soft)', lineHeight: 1.5, fontWeight: 600 }}>
              5 kategorinin tamamından dengeli dağılmış gerçekçi deneme sınavı. İstersen süresiz, istersen 40 dakikalık
              sakin sayaçla çöz.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={onStartExam} style={{ width: '100%' }}>
            Yeni Deneme Sınavı Başlat
          </button>
        </div>

        {/* Daily Quick Warmup */}
        <div
          className="card card-interactive"
          style={{
            padding: 22,
            borderColor: '#FDBA74',
            background: 'linear-gradient(180deg, #FFFFFF 0%, #FFF7ED 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: '#FFEDD5',
                  color: '#EA580C',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Zap size={22} />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.22rem' }}>Günün Hızlı Antrenmanı</h2>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#EA580C' }}>
                  5 Karışık Soru • Anında Çözümlü
                </div>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-soft)', lineHeight: 1.5, fontWeight: 600 }}>
              Her kategoriden 1 taze soru! İpucu, sesli okuma ve adım adım çocuk dostu çözüm açıklamasıyla günlük zihin
              ısınması.
            </p>
          </div>
          <button type="button" className="btn btn-accent" onClick={onStartDaily} style={{ width: '100%' }}>
            5 Soruluk Isınmaya Başla
          </button>
        </div>

        {/* Printable A4 Worksheet */}
        <div
          className="card card-interactive"
          style={{
            padding: 22,
            borderColor: '#6EE7B7',
            background: 'linear-gradient(180deg, #FFFFFF 0%, #ECFDF5 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: '#D1FAE5',
                  color: '#059669',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Printer size={22} />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.22rem' }}>A4 Yazdırılabilir Kağıt</h2>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#059669' }}>
                  PDF Çıktı • Cevap Anahtarlı
                </div>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-soft)', lineHeight: 1.5, fontWeight: 600 }}>
              Ekran dışında kalem-kağıtla çalışmak isteyenler için tek tıkla yeni A4 çalışma yaprağı ve cevap anahtarı
              üretip yazdır.
            </p>
          </div>
          <button type="button" className="btn btn-success" onClick={onOpenPrint} style={{ width: '100%' }}>
            Çalışma Kağıdı Oluştur
          </button>
        </div>
      </section>

      {/* Category Workshop Grid */}
      <section>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 14,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BookOpen size={22} color="#1D6FE2" />
            <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Kategori Atölyesi (Alıştırma Modu)</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--ink-soft)' }}>Soru Sayısı:</span>
            <div className="pill-group">
              {[8, 12, 16].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  className={`pill ${questionCount === cnt ? 'active' : ''}`}
                  onClick={() => onQuestionCountChange(cnt)}
                  style={{ padding: '5px 12px', fontSize: '0.85rem' }}
                >
                  {cnt} Soru
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 14,
          }}
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="card card-interactive"
              onClick={() => onStartCategory(cat.id)}
              style={{
                padding: '18px 18px 20px',
                textAlign: 'left',
                borderColor: cat.borderColor,
                background: `linear-gradient(180deg, #FFFFFF 0%, ${cat.bgSoft} 100%)`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: '1.8rem' }}>{cat.emoji}</span>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      padding: '3px 9px',
                      borderRadius: 999,
                      background: '#FFFFFF',
                      color: cat.accent,
                      border: `1.5px solid ${cat.borderColor}`,
                    }}
                  >
                    {DIFFICULTY_META[difficulty].mascot} {DIFFICULTY_META[difficulty].label}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem', color: 'var(--ink)' }}>{cat.title}</h3>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-soft)', lineHeight: 1.45, fontWeight: 600 }}>
                  {cat.description}
                </p>
              </div>
              <div
                style={{
                  fontWeight: 800,
                  fontSize: '0.88rem',
                  color: cat.accent,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span>{questionCount} Yeni Soru Üret</span>
                <span>→</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Calm Pedagogical Note */}
      <section
        style={{
          padding: '16px 20px',
          borderRadius: 16,
          background: '#FFFFFF',
          border: '1.5px dashed var(--border-strong)',
          color: 'var(--ink-soft)',
          fontSize: '0.9rem',
          fontWeight: 600,
          lineHeight: 1.55,
        }}
      >
        💡 <strong>Veli & Öğretmen İpucu:</strong> Soruları çözerken acele ettirmeden çocuğunuzun düşüncesini sesli
        anlatmasını isteyin. Yanlış cevap verdiğinde hemen doğruyu söylemek yerine{' '}
        <em>“Neden bu seçeneği tercih ettin, sence kural ne olabilir?”</em> diye sorarak birlikte keşfedin.
      </section>
    </div>
  );
};
