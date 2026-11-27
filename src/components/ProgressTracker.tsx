import React from 'react';
import { ArrowLeft, Trash2, Trophy } from 'lucide-react';
import { CATEGORIES, DIFFICULTY_META, evaluateScore } from '../engine/categories';
import type { CategoryId, ExamHistoryEntry } from '../types/bilsem';

interface ProgressTrackerProps {
  history: ExamHistoryEntry[];
  onBack: () => void;
  onClear: () => void;
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({ history, onBack, onClear }) => {
  const totals: Record<CategoryId, { correct: number; total: number }> = {
    pattern: { correct: 0, total: 0 },
    spatial: { correct: 0, total: 0 },
    numerical: { correct: 0, total: 0 },
    verbal: { correct: 0, total: 0 },
    attention: { correct: 0, total: 0 },
  };

  let allTotal = 0;
  let allCorrect = 0;
  history.forEach((h) => {
    allTotal += h.total;
    allCorrect += h.correct;
    (Object.keys(totals) as CategoryId[]).forEach((cat) => {
      totals[cat].correct += h.byCategory[cat]?.correct ?? 0;
      totals[cat].total += h.byCategory[cat]?.total ?? 0;
    });
  });

  const avgScore = allTotal > 0 ? Math.round((allCorrect / allTotal) * 100) : 0;

  return (
    <div className="animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div
        className="card"
        style={{
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={onBack} style={{ padding: '7px 12px', fontSize: '0.88rem' }}>
            <ArrowLeft size={16} /> Ana Sayfa
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Çalışma Takip Çizelgesi</h1>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
              Tamamlanan tüm deneme ve kategori alıştırmaları tarayıcında güvenle saklanır.
            </div>
          </div>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              if (window.confirm('Tüm çalışma geçmişini silmek istediğine emin misin?')) {
                onClear();
              }
            }}
            style={{ color: '#DC2626', borderColor: '#FCA5A5', padding: '7px 12px', fontSize: '0.84rem' }}
          >
            <Trash2 size={15} /> Geçmişi Temizle
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="card" style={{ padding: '42px 24px', textAlign: 'center' }}>
          <Trophy size={46} color="#F59E0B" style={{ marginBottom: 10 }} />
          <h2 style={{ margin: '0 0 8px' }}>Henüz tamamlanmış bir çalışma yok</h2>
          <p style={{ margin: '0 auto 18px', maxWidth: 460, color: 'var(--ink-soft)', fontWeight: 600 }}>
            Bir deneme sınavı veya kategori alıştırması tamamladığında puanların, güçlü olduğun alanlar ve gelişim
            grafiğin burada görünecek!
          </p>
          <button type="button" className="btn btn-primary" onClick={onBack}>
            İlk Alıştırmaya Başla
          </button>
        </div>
      ) : (
        <>
          {/* Overall Category Mastery */}
          <section className="card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Kategori Bazlı Genel Başarı</h2>
              <span
                style={{
                  padding: '5px 14px',
                  borderRadius: 999,
                  background: '#EFF6FF',
                  color: '#1D6FE2',
                  fontWeight: 800,
                  fontSize: '0.9rem',
                }}
              >
                Toplam {allTotal} Soru • Genel Ortalama: %{avgScore}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
              {CATEGORIES.map((cat) => {
                const st = totals[cat.id];
                const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
                return (
                  <div
                    key={cat.id}
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      background: cat.bgSoft,
                      border: `1.5px solid ${cat.borderColor}`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.92rem', marginBottom: 6 }}>
                      <span>
                        {cat.emoji} {cat.shortTitle}
                      </span>
                      <span style={{ color: cat.accent }}>{st.total > 0 ? `%${pct}` : '—'}</span>
                    </div>
                    <div style={{ height: 9, borderRadius: 999, background: '#FFFFFF', overflow: 'hidden', marginBottom: 6 }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: cat.accent, borderRadius: 999 }} />
                    </div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-soft)' }}>
                      {st.correct} doğru / {st.total} soru
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Table */}
          <section className="card" style={{ padding: 20, overflowX: 'auto' }}>
            <h2 style={{ margin: '0 0 14px', fontSize: '1.2rem' }}>Tamamlanan Çalışmalar</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border)', textAlign: 'left', color: 'var(--ink-muted)' }}>
                  <th style={{ padding: '10px 8px' }}>Tarih</th>
                  <th style={{ padding: '10px 8px' }}>Çalışma</th>
                  <th style={{ padding: '10px 8px' }}>Seviye</th>
                  <th style={{ padding: '10px 8px' }}>Doğru</th>
                  <th style={{ padding: '10px 8px' }}>Puan</th>
                  <th style={{ padding: '10px 8px' }}>Değerlendirme</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => {
                  const ev = evaluateScore(item.score);
                  const dm = DIFFICULTY_META[item.difficulty];
                  return (
                    <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 700, color: 'var(--ink-soft)' }}>{item.date}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 800 }}>{item.title}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>
                        {dm.mascot} {dm.label}
                      </td>
                      <td style={{ padding: '10px 8px', fontWeight: 800 }}>
                        {item.correct} / {item.total}
                      </td>
                      <td className="font-display" style={{ padding: '10px 8px', fontWeight: 700, color: '#1D6FE2' }}>
                        {item.score}
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: 999,
                            background: ev.bg,
                            color: ev.color,
                            fontWeight: 800,
                            fontSize: '0.8rem',
                          }}
                        >
                          {ev.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
};
