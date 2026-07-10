// src/views/ResultsPage.tsx
import React from "react";
import { useExam } from "../context/ExamContext";
import { PASS_THRESHOLD } from "../constants";

const ResultsPage: React.FC = () => {
  const { resetExam, userAnswers, questions } = useExam();

  const total = questions.length;
  const correctCount = questions.reduce((acc, q) => {
    const userAns = userAnswers[q.id];
    return acc + (userAns === q.correctOptionId ? 1 : 0);
  }, 0);

  const scorePercent = total === 0 ? 0 : Math.round((correctCount / total) * 100);
  const passed = scorePercent / 100 >= PASS_THRESHOLD;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4 text-center">Exam Results</h1>

      <div className="flex justify-center items-baseline mb-6">
        <div
          className={`text-6xl font-bold ${
            passed ? "text-green-600" : "text-red-600"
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
        {questions.map((q) => {
          const userAns = userAnswers[q.id];
          const isCorrect = userAns === q.correctOptionId;
          return (
            <div
              key={q.id}
              className="p-4 border rounded-lg bg-gray-50 border-gray-300"
            >
              <h2 className="font-semibold mb-2">{q.questionText}</h2>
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
              <div className="mt-2 text-gray-800">
                <p className="font-medium">Explanation:</p>
                <p className="mt-1">{q.explanation}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center">
        <button
          onClick={resetExam}
          className="px-8 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  );
};

export default ResultsPage;
