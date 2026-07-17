import type { QuestionSetId } from "../data/questionLoader";
import type { Question, UserAnswer } from "../types";

type QuestionGridProps = {
  selectedSetId: QuestionSetId | null;
  sessionQuestions: Question[];
  userAnswers: UserAnswer;
  currentIndex: number;
  setCurrentIndex: (i: number) => void;
};

const QuestionGrid: React.FC<QuestionGridProps> = ({
  selectedSetId,
  sessionQuestions,
  userAnswers,
  currentIndex,
  setCurrentIndex,
}) => {
  if (!selectedSetId || sessionQuestions.length <= 0) return null;

  return (
    <div className="mt-8 w-full max-w-2xl">
      <h3 className="text-lg font-medium mb-3 text-solarized-base2">Questions</h3>
      <div className="grid grid-cols-10 gap-2">
        {sessionQuestions.map((q, i) => {
          const isActive = i === currentIndex;
          const isAnswered = userAnswers[q.id] !== undefined;
          let stateClasses = "bg-solarized-base02 border-solarized-base01 text-solarized-base1 hover:bg-solarized-base01/40";
          if (isActive) {
            stateClasses = "bg-solarized-blue border-solarized-blue text-solarized-base3";
          } else if (isAnswered) {
            stateClasses = "bg-solarized-green/15 border-solarized-green text-solarized-green hover:bg-solarized-green/25";
          }
          return (
            <button
              key={q.id}
              onClick={() => setCurrentIndex(i)}
              title={isAnswered ? "Answered" : "Not answered yet"}
              className={`p-2 rounded border text-sm transition-colors ${stateClasses}`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-solarized-base0">
        <span className="inline-block w-2 h-2 rounded-full bg-solarized-green/60 mr-1 align-middle" />
        Answered
        <span className="inline-block w-2 h-2 rounded-full bg-solarized-base01 ml-4 mr-1 align-middle" />
        Not answered
      </p>
    </div>
  );
};

export default QuestionGrid;
