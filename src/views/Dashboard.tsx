import React from 'react';
import { useExam } from '../context/ExamContext';
import { BookOpen, Timer } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { setMode } = useExam();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">ProExam CBT Platform</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
        <button 
          onClick={() => setMode('practice')}
          className="flex flex-col items-center p-8 bg-white border-2 border-blue-500 rounded-xl hover:bg-blue-50 transition-colors group"
        >
          <BookOpen className="w-12 h-12 mb-4 text-blue-500 group-hover:scale-110 transition-transform" />
          <span className="text-xl font-semibold text-gray-700">Practice Mode</span>
          <p className="text-sm text-gray-500 text-center mt-2">Immediate feedback and explanations</p>
        </button>

        <button 
          onClick={() => setMode('exam')}
          className="flex flex-col items-center p-8 bg-white border-2 border-red-500 rounded-xl hover:bg-red-50 transition-colors group"
        >
          <Timer className="w-12 h-12 mb-4 text-red-500 group-hover:scale-110 transition-transform" />
          <span className="text-xl font-semibold text-gray-700">Exam Mode</span>
          <p className="text-sm text-gray-500 text-center mt-2">Timed simulation (40 Minutes)</p>
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
