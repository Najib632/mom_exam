// src/views/Dashboard.tsx
import React from "react";
import { useExam } from "../context/ExamContext";
import { BookOpen, Timer } from "lucide-react";
import { questionSets, loadQuestionsBySet } from "../data/questionLoader";
import { PRACTICE_QUESTION_LIMIT, EXAM_QUESTION_LIMIT } from "../constants";

const Dashboard: React.FC = () => {
  const { setMode, setQuestionSetId, selectedSetId } = useExam();

  // compute allowed count and current index for highlighting
  let allowedCount = 0;
  if (selectedSetId) {
    try {
      const all = loadQuestionsBySet(selectedSetId);
      const storedMode = localStorage.getItem("exam_mode");
      const limit = storedMode === "exam" ? EXAM_QUESTION_LIMIT : PRACTICE_QUESTION_LIMIT;
      allowedCount = Math.min(limit, all.length);
    } catch {
      allowedCount = 0;
    }
  }

  const storedIndexRaw = localStorage.getItem("exam_current_index");
  const currentIndex = storedIndexRaw ? parseInt(storedIndexRaw, 10) : 0;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">
        ProExam CBT Platform
      </h1>

      {/* Question‑set selector */}
      <div className="mb-6 w-full max-w-2xl">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">
          Choose a Subject / Question Set
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {questionSets.map((set) => (
            <button
              key={set.id}
              onClick={() => setQuestionSetId(set.id)}
              className={`p-4 border rounded-lg transition-colors ${selectedSetId === set.id
                ? "border-blue-600 bg-blue-50"
                : "border-gray-300 hover:border-gray-400 bg-white"
                }`}
            >
              {set.name}
            </button>
          ))}
        </div>
      </div>

      {/* Mode selector – enabled only after a set is chosen */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
        <button
          onClick={() => setMode("practice")}
          disabled={!selectedSetId}
          className="flex flex-col items-center p-8 bg-white border-2 border-blue-500 rounded-xl hover:bg-blue-50 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <BookOpen className="w-12 h-12 mb-4 text-blue-500 group-hover:scale-110 transition-transform" />
          <span className="text-xl font-semibold text-gray-700">
            Practice Mode
          </span>
          <p className="text-sm text-gray-500 text-center mt-2">
            Immediate feedback
          </p>
        </button>

        <button
          onClick={() => setMode("exam")}
          disabled={!selectedSetId}
          className="flex flex-col items-center p-8 bg-white border-2 border-red-500 rounded-xl hover:bg-red-50 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Timer className="w-12 h-12 mb-4 text-red-500 group-hover:scale-110 transition-transform" />
          <span className="text-xl font-semibold text-gray-700">
            Exam Mode
          </span>
          <p className="text-sm text-gray-500 text-center mt-2">
            Timed simulation (40 Minutes)
          </p>
        </button>
      </div>

      {/* Question-number buttons when a set is chosen */}
      {selectedSetId && allowedCount > 0 && (
        <div className="mt-8 w-full max-w-2xl">
          <h3 className="text-lg font-medium mb-3">Questions</h3>
          <div className="grid grid-cols-10 gap-2">
            {Array.from({ length: allowedCount }).map((_, i) => {
              const idx = i;
              const isActive = idx === currentIndex;
              return (
                <button
                  key={i}
                  onClick={() => {
                    localStorage.setItem("exam_current_index", String(idx));
                    // also set stored limit so QuestionView can pick it up
                    const storedMode = localStorage.getItem("exam_mode");
                    const limit = storedMode === "exam" ? EXAM_QUESTION_LIMIT : PRACTICE_QUESTION_LIMIT;
                    localStorage.setItem("exam_question_limit", String(Math.min(limit, allowedCount)));
                    // if user is already in a mode, nothing else; otherwise do nothing
                  }}
                  className={`p-2 rounded border text-sm ${isActive ? "bg-blue-600 text-white" : "bg-white hover:bg-gray-100"}`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
