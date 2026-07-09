import React, { useState } from 'react';
import { ExamProvider, useExam } from './context/ExamContext';
import Dashboard from './views/Dashboard';
import QuestionView from './views/QuestionView';
import ResultsPage from './views/ResultsPage';

function AppContent() {
  const { currentMode } = useExam();
  const [view, setView] = useState<'dashboard' | 'exam' | 'results'>('dashboard');

  // Simple routing logic based on mode and state
  if (view === 'results') return <ResultsPage />;
  if (currentMode && view === 'dashboard') {
    // If a mode is selected, we move to the exam view
    return <QuestionView />;
  }

  return <Dashboard />;
}

function App() {
  return (
    <ExamProvider>
      <div className="min-h-screen bg-white text-gray-900 font-sans">
        <AppContent />
      </div>
    </ExamProvider>
  );
}

export default App;
