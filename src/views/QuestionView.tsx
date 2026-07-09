import React from 'react';
import { useExam } from '../context/ExamContext';
import { mockQuestions } from '../data/mockQuestions';

const QuestionView: React.FC = () => {
  const { currentMode, setUserAnswer, userAnswers } = useExam();
  
  // For scaffolding, we just show the first question
  const question = mockQuestions[0];

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <span className="px-3 py-1 bg-gray-200 rounded-full text-sm font-medium uppercase">
          {currentMode} Mode
        </span>
        {currentMode === 'exam' && (
          <div className="text-red-600 font-mono text-xl font-bold">40:00</div>
        )}
      </div>

      <h2 className="text-2xl font-semibold mb-6">{question.questionText}</h2>

      <div className="space-y-3">
        {question.options.map((option) => (
          <button
            key={option.id}
            onClick={() => setUserAnswer(question.id, option.id)}
            className={`w-full text-left p-4 rounded-lg border transition-all ${
              userAnswers[question.id] === option.id 
                ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200' 
                : 'border-gray-300 hover:border-gray-400 bg-white'
            }`}
          >
            <span className="font-bold mr-3">{option.id}.</span> {option.text}
          </button>
        ))}
      </div>

      <div className="mt-8 flex justify-between">
        <button className="px-6 py-2 text-gray-600 hover:underline">Previous</button>
        <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Next</button>
      </div>
    </div>
  );
};

export default QuestionView;
