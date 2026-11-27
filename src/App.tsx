import React, { useState } from 'react';
import { BarChart3, Home, Printer } from 'lucide-react';
import { CATEGORY_MAP, DIFFICULTY_META } from './engine/categories';
import { generateCategoryQuiz, generateMockExam, gradeToDifficulty } from './engine';
import type { CategoryId, Difficulty, ExamHistoryEntry, GradeLevel, Question } from './types/bilsem';
import { clearHistory, loadHistory, saveHistoryEntry } from './utils/storage';
import { HomeDashboard } from './components/HomeDashboard';
import { QuizRunner } from './components/QuizRunner';
import { ResultReport } from './components/ResultReport';
import { PrintWorksheet } from './components/PrintWorksheet';
import { ProgressTracker } from './components/ProgressTracker';

type AppView =
  | { kind: 'home' }
  | {
      kind: 'quiz';
      mode: 'deneme' | 'kategori' | 'gunluk';
      title: string;
      category?: CategoryId;
      questions: Question[];
    }
  | {
      kind: 'result';
      mode: 'deneme' | 'kategori' | 'gunluk';
      title: string;
      category?: CategoryId;
      questions: Question[];
      answers: (number | null)[];
      durationSec: number;
    }
  | { kind: 'print' }
  | { kind: 'progress' };

export const App: React.FC = () => {
  const [grade, setGrade] = useState<GradeLevel>(2);
  const [difficulty, setDifficulty] = useState<Difficulty>('orta');
  const [questionCount, setQuestionCount] = useState<number>(8);
  const [view, setView] = useState<AppView>({ kind: 'home' });
  const [history, setHistory] = useState<ExamHistoryEntry[]>(() => loadHistory());

  const handleGradeChange = (g: GradeLevel) => {
    setGrade(g);
    setDifficulty(gradeToDifficulty(g, difficulty));
  };

  const startMockExam = () => {
    const qs = generateMockExam(difficulty, grade, 20);
    const gradeLabel = grade === 'karma' ? 'Karma' : `${grade}. Sınıf`;
    setView({
      kind: 'quiz',
      mode: 'deneme',
      title: `BİLSEM ${gradeLabel} Deneme Sınavı`,
      questions: qs,
    });
  };

  const startDaily = () => {
    const qs = generateMockExam(difficulty, grade, 5);
    setView({
      kind: 'quiz',
      mode: 'gunluk',
      title: 'Günün Hızlı Antrenmanı (5 Soru)',
      questions: qs,
    });
  };

  const startCategory = (cat: CategoryId) => {
    const qs = generateCategoryQuiz(cat, difficulty, questionCount);
    setView({
      kind: 'quiz',
      mode: 'kategori',
      category: cat,
      title: `${CATEGORY_MAP[cat].title} (${DIFFICULTY_META[difficulty].label})`,
      questions: qs,
    });
  };

  const handleCompleteQuiz = (
    questions: Question[],
    answers: (number | null)[],
    durationSec: number
  ) => {
    if (view.kind !== 'quiz') return;
    const total = questions.length;
    const correct = questions.reduce((acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0), 0);
    const score = Math.round((correct / total) * 100);
    const byCategory: Record<CategoryId, { correct: number; total: number }> = {
      pattern: { correct: 0, total: 0 },
      spatial: { correct: 0, total: 0 },
      numerical: { correct: 0, total: 0 },
      verbal: { correct: 0, total: 0 },
      attention: { correct: 0, total: 0 },
    };
    questions.forEach((q, idx) => {
      byCategory[q.category].total += 1;
      if (answers[idx] === q.correctIndex) byCategory[q.category].correct += 1;
    });

    const now = new Date();
    const dateStr = now.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });

    const entry: ExamHistoryEntry = {
      id: `hist_${Date.now()}`,
      date: dateStr,
      mode: view.mode,
      title: view.title,
      difficulty,
      grade,
      total,
      correct,
      score,
      durationSec,
      byCategory,
    };
    setHistory(saveHistoryEntry(entry));

    setView({
      kind: 'result',
      mode: view.mode,
      title: view.title,
      category: view.category,
      questions,
      answers,
      durationSec,
    });
  };

  const handleRestartSimilar = () => {
    if (view.kind !== 'result') return;
    if (view.mode === 'deneme') startMockExam();
    else if (view.mode === 'gunluk') startDaily();
    else if (view.category) startCategory(view.category);
  };

  const totalSolvedCount = history.reduce((acc, h) => acc + h.total, 0);

  return (
    <div className="app-shell">
      {/* Persistent Top Navbar */}
      <nav className="navbar no-print">
        <button type="button" className="brand" onClick={() => setView({ kind: 'home' })}>
          <div className="brand-badge">B</div>
          <div>
            <div className="brand-title">BİLSEM Atölyesi</div>
            <div className="brand-sub">1., 2. ve 3. Sınıf Zihinsel Yetenek</div>
          </div>
        </button>

        <div className="nav-actions">
          <button
            type="button"
            className={`btn ${view.kind === 'home' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setView({ kind: 'home' })}
            style={{ padding: '8px 14px', fontSize: '0.9rem' }}
          >
            <Home size={16} /> Ana Sayfa
          </button>
          <button
            type="button"
            className={`btn ${view.kind === 'print' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setView({ kind: 'print' })}
            style={{ padding: '8px 14px', fontSize: '0.9rem' }}
          >
            <Printer size={16} /> A4 Kağıt
          </button>
          <button
            type="button"
            className={`btn ${view.kind === 'progress' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setView({ kind: 'progress' })}
            style={{ padding: '8px 14px', fontSize: '0.9rem' }}
          >
            <BarChart3 size={16} /> Takip ({history.length})
          </button>
        </div>
      </nav>

      {/* Active View */}
      <main>
        {view.kind === 'home' && (
          <HomeDashboard
            grade={grade}
            difficulty={difficulty}
            questionCount={questionCount}
            onGradeChange={handleGradeChange}
            onDifficultyChange={setDifficulty}
            onQuestionCountChange={setQuestionCount}
            onStartExam={startMockExam}
            onStartDaily={startDaily}
            onStartCategory={startCategory}
            onOpenPrint={() => setView({ kind: 'print' })}
            totalSolvedCount={totalSolvedCount}
          />
        )}

        {view.kind === 'quiz' && (
          <QuizRunner
            key={view.questions[0]?.id}
            title={view.title}
            mode={view.mode}
            initialQuestions={view.questions}
            onExit={() => setView({ kind: 'home' })}
            onComplete={handleCompleteQuiz}
          />
        )}

        {view.kind === 'result' && (
          <ResultReport
            title={view.title}
            questions={view.questions}
            answers={view.answers}
            durationSec={view.durationSec}
            onRestartSimilar={handleRestartSimilar}
            onGoHome={() => setView({ kind: 'home' })}
          />
        )}

        {view.kind === 'print' && (
          <PrintWorksheet
            difficulty={difficulty}
            grade={grade}
            onBack={() => setView({ kind: 'home' })}
          />
        )}

        {view.kind === 'progress' && (
          <ProgressTracker
            history={history}
            onBack={() => setView({ kind: 'home' })}
            onClear={() => {
              clearHistory();
              setHistory([]);
            }}
          />
        )}
      </main>
    </div>
  );
};

export default App;
