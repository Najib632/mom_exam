# Product Requirements Document (PRD)
## Project: ProExam CBT Platform

| Document Details | |
| :--- | :--- |
| **Version:** | 1.0 |
| **Status:** | Draft |
| **Date:** | October 10, 2026 |
| **Product Owner:** | Najib Muhammad |

---

### 1. Executive Summary
The **ProExam CBT Platform** is a web-based application designed to help professionals prepare for certification exams. The platform differentiates itself by offering two distinct modes of engagement: a **Learning Mode** for immediate reinforcement and a **Simulation Mode** for realistic exam timing and conditions.

### 2. User Personas
*   **The Aspiring Professional:** A user studying for a certification (e.g., PMP, CPA, IT Certs). They need to understand *why* an "answer" is correct (Learning Mode) and also need to know if they can finish the actual exam within the time limit (Simulation Mode).

### 3. Functional Requirements

#### 3.1. Dashboard & Navigation
*   **FR-1.1:** The landing page must allow the user to select between "Practice Mode" and "Exam Mode."
*   **FR-1.2:** The system must display a list of available subjects or question sets.

#### 3.2. Practice Mode (The "Learning" Phase)
*   **FR-2.1:** **Immediate Feedback:** When a user selects an option, the system must instantly mark the selection as Correct (Green) or Incorrect (Red).
*   **FR-2.2:** **Explanation Reveal:** Immediately after an attempt, the correct "answer" and a detailed explanation must be displayed below the question.
*   **FR-2.3:** **No Timer:** There shall be no countdown timer in this mode to allow the user to read and understand concepts at their own pace.
*   **FR-2.4:** **Navigation:** Users can freely navigate "Next" or "Previous" without restrictions.

#### 3.3. Exam Mode (The "Simulation" Phase)
*   **FR-3.1:** **Timer Implementation:** A countdown timer must be visible on the screen, set strictly to **40 minutes**.
*   **FR-3.2:** **Blind Attempt:** When a user selects an option, the system must **not** reveal whether the "answer" is correct or incorrect. No explanations are shown during the exam.
*   **FR-3.3:** **Progress Saving:** The system must temporarily store the user's selected option for each question.
*   **FR-3.4:** **Auto-Submission:** If the timer reaches **00:00**, the system must automatically trigger the "Final Submit" action and lock the exam.
*   **FR-3.5:** **Manual Submission:** A "Final Submit" button must be available. If clicked before time runs out, the exam ends immediately.

#### 3.4. Results & Review (Post-Exam)
*   **FR-4.1:** **Score Calculation:** Upon submission (manual or auto), the system must calculate the total score based on correct answers.
*   **FR-4.2:** **"answer" Reveal:** The results screen must display the full list of questions, the user's selected "answer", the correct "answer", and the explanation for every question.
*   **FR-4.3:** **Pass/Fail Indicator:** A visual indicator (Pass/Fail) based on a defined threshold (e.g., 50% or configurable).

---

### 4. Data Requirements

#### 4.1. Question Object Structure
To support the requirements, the question data model must adhere to the following structure (JSON format):

```json
{
  "id": "unique_id_1",
  "questionText": "What is the primary function of a router?",
  "options": [
    { "id": "A", "text": "Switching" },
    { "id": "B", "text": "Routing" },
    { "id": "C", "text": "Firewalling" },
    { "id": "D", "text": "None of the above" }
  ],
  "correctOptionId": "B",
  "explanation": "A router's primary job is to route data packets between different networks."
}
```

---

### 5. User Experience (UX) Flows

#### Flow "A": Practice Mode
1.  User selects "Practice Mode."
2.  Screen loads Question 1.
3.  User clicks Option "C".
4.  **System Action:** Option "C" turns Red (Wrong). Option "B" (Correct) turns Green.
5.  **System Action:** An "Explanation" box expands below the options.
6.  User reads explanation, clicks "Next."

#### Flow "B": Exam Mode
1.  User selects "Exam Mode."
2.  Timer starts at 40:00.
3.  Screen loads Question 1.
4.  User clicks Option "A".
5.  **System Action:** Option "A" is highlighted as selected, but no color feedback (Green/Red) is given.
6.  User clicks "Next."
7.  ... [User continues] ...
8.  User clicks "Final Submit" (or Timer hits 00:00).
9.  **System Action:** Exam locks. Redirect to Result Page.
10. Result Page shows Score: 80%. User scrolls down to see Question 1 (marked Wrong) with explanation now visible.

---

### 6. Non-Functional Requirements
*   **Performance:** Page load times for questions must be under 200ms.
*   **Responsiveness:** The platform must be fully responsive on Mobile, Tablet, and Desktop.
*   **Accessibility:** High contrast colors for Correct (Green) and Incorrect (Red) indicators.

---

### 7. Proposed Technical Stack (For Scaffolding)
*   **Framework:** Bun/Vite
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS
*   **State Management:** React Context API (to share timer and answers across components)
*   **Icon Library:** Lucide React

---

### 8. Future Scope (Phase 2)
*   User login/authentication to save history.
*   Admin panel to add/edit questions.
*   Category filtering (e.g., "Math only", "English only").
