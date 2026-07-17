// src/views/ResultsPage.tsx
import React from "react";
import { useExam } from "../context/ExamContext";
import { PASS_THRESHOLD } from "../constants";
import { getDefaultQuestionLimit } from "../utils/examLimits";
import type { Question } from "../types";
import { ArrowLeft } from "lucide-react";

const ResultsPage: React.FC = () => {
  const { resetExam, userAnswers, questions, questionLimit, currentMode } = useExam();

  // Grade against the same subset the person was actually tested on, not
  // the full question bank for the subject — otherwise every question
  // beyond the exam/practice limit gets silently counted as wrong.
  const limit = questionLimit > 0 ? questionLimit : getDefaultQuestionLimit(currentMode, questions.length);
  const sessionQuestions: Question[] = questions.slice(0, Math.min(limit, questions.length));

  const total = sessionQuestions.length;
  const correctCount = sessionQuestions.reduce((acc, q) => {
    const userAns = userAnswers[q.id];
    return acc + (userAns === q.correctOptionId ? 1 : 0);
  }, 0);

  const scorePercent = total === 0 ? 0 : Math.round((correctCount / total) * 100);
  const passed = scorePercent / 100 >= PASS_THRESHOLD;

  return (
    <div className="min-h-screen w-full bg-solarized-base01">
      <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4 text-center">Exam Results</h1>

      <div className="flex justify-center items-baseline mb-6">
        <div
          className={`text-6xl font-bold ${passed ? "text-green-600" : "text-red-600"
            }`}
        >
          {scorePercent}%
        </div>
        <span className="ml-4 text-xl font-medium text-gray-600">
          {passed ? "Pass" : "Fail"}
        </span>
      </div>

      <p className="text-center text-lg text-gray-700 mb-8">
        You {passed ? "passed" : "did not pass"} the certification.
      </p>

      {/* Detailed per‑question breakdown */}
      <div className="space-y-6">
        {sessionQuestions.map((q, i) => {
          const userAns = userAnswers[q.id];
          return (
            <div
              key={q.id}
              className="p-4 border rounded-lg bg-gray-50 border-gray-300"
            >
              <h2 className="font-semibold mb-2">
                <span className="text-gray-500 mr-2">Q{i + 1}</span>
                {q.questionText}
              </h2>
              <ul className="list-disc pl-5 mb-2">
                {q.options.map((opt) => {
                  const isSelected = opt.id === userAns;
                  const isAnswer = opt.id === q.correctOptionId;
                  const bg =
                    isAnswer
                      ? "bg-green-100"
                      : isSelected && !isAnswer
                        ? "bg-red-100"
                        : "";
                  return (
                    <li
                      key={opt.id}
                      className={`mb-1 p-1 rounded ${bg}`}
                    >
                      <span className="font-bold">{opt.id}.</span>{" "}
                      {opt.text}
                      {isAnswer && (
                        <span className="ml-2 text-green-600 font-medium">
                          (Correct)
                        </span>
                      )}
                      {isSelected && !isAnswer && (
                        <span className="ml-2 text-red-600 font-medium">
                          (Your choice)
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center">
        <button
          onClick={resetExam}
          className="inline-flex items-center gap-2 px-8 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Dashboard
        </button>
      </div>
      </div>
    </div>
  );
};

export default ResultsPage;
