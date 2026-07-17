// src/utils/examLimits.ts
import { PRACTICE_QUESTION_LIMIT, EXAM_QUESTION_LIMIT } from "../constants";
import type { ExamMode } from "../types";

/**
 * The number of questions a session should be capped at, given the mode
 * and how many questions actually exist in the loaded set.
 *
 * Centralized here so ExamContext, QuestionView, and ResultsPage can't
 * drift out of sync on what "the default limit" means.
 */
export const getDefaultQuestionLimit = (
  mode: ExamMode | null,
  totalAvailable: number
): number => {
  const modeLimit = mode === "exam" ? EXAM_QUESTION_LIMIT : PRACTICE_QUESTION_LIMIT;
  return Math.min(modeLimit, totalAvailable);
};
