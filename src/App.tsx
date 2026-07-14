// src/App.tsx
import { ExamProvider, useExam } from "./context/ExamContext";
import Dashboard from "./views/Dashboard";
import QuestionView from "./views/QuestionView";
import ResultsPage from "./views/ResultsPage";

function Header() {
  const { currentMode, examFinished, resetExam } = useExam();

  if (!currentMode && !examFinished) return null;

  return (
    <div className="w-full bg-white border-b px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="text-lg font-semibold">ProExam</div>
        <div>
          <button
            onClick={resetExam}
            className="px-3 py-1 bg-gray-800 text-white rounded-md hover:bg-gray-900"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

function AppContent() {
  const { currentMode, examFinished } = useExam();

  if (examFinished) {
    return <ResultsPage />;
  }

  if (currentMode) {
    return <QuestionView />;
  }

  return <Dashboard />;
}

function App() {
  return (
    <ExamProvider>
      <div className="min-h-screen bg-white text-gray-900 font-sans">
        <Header />
        <AppContent />
      </div>
    </ExamProvider>
  );
}

export default App;
