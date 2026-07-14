import type { QuestionSetId } from "../data/questionLoader";
import { loadQuestionsBySet } from "../data/questionLoader";
import { PRACTICE_QUESTION_LIMIT, EXAM_QUESTION_LIMIT } from "../constants";

type QuestionGridProps = {
  selectedSetId: QuestionSetId | null;
  allowedCount: number;
  currentIndex: number;
  setCurrentIndex: (i: number) => void;
  questionLimit: number;
  setQuestionLimit: (n: number) => void;
  currentMode: "exam" | "practice" | null;
};

const QuestionGrid: React.FC<QuestionGridProps> = ({
  selectedSetId,
  allowedCount,
  currentIndex,
  setCurrentIndex,
  questionLimit,
  setQuestionLimit,
  currentMode,
}) => {
  if (!selectedSetId || allowedCount <= 0) return null;

  return (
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
                setCurrentIndex(idx);
                if (!questionLimit) {
                  // initialize question limit in context if not set
                  try {
                    const all = loadQuestionsBySet(selectedSetId!);
                    const fallbackLimit = currentMode === "exam" ? EXAM_QUESTION_LIMIT : PRACTICE_QUESTION_LIMIT;
                    setQuestionLimit(Math.min(fallbackLimit, all.length));
                  } catch {
                    // ignore
                  }
                }
              }}
              className={`p-2 rounded border text-sm ${isActive ? "bg-blue-600 text-white" : "bg-white hover:bg-gray-100"}`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuestionGrid;
