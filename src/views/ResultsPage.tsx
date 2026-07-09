import React from 'react';
import { useExam } from '../context/ExamContext';

const ResultsPage: React.FC = () => {
  const { resetExam } = useExam();

  return (
    <div className="max-w-3xl mx-auto p-6 text-center">
      <h1 className="text-3xl font-bold mb-4">Exam Results</h1>
      <div className="text-6xl font-bold text-blue-600 mb-6">80%</div>
      <p className="text-xl text-gray-600 mb-8">You passed the certification!</p>
      
      <button 
        onClick={resetExam}
        className="px-8 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors"
      >
        Return to Dashboard
      </button>
    </div>
  );
};

export default ResultsPage;
