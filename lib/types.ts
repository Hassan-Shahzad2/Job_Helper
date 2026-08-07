export type CareerAction = "cv_tailoring" | "interview_simulation";

export interface CareerRequest {
  email: string;
  action: CareerAction;
  resume: string;
  jobDescription: string;
  emailReport: boolean; // maps to the n8n Gmail node
}

export interface CvTailoringResult {
  type: "cv_tailoring";
  matchScore: number; // 0–100 (ATS alignment)
  summary: string;
  optimizedResume: string;
  changes: { before: string; after: string; reason: string }[];
  keywords: { term: string; matched: boolean }[];
}

export interface InterviewQuestion {
  category: string;
  question: string;
  tip: string;
  idealAnswer?: string;   // recommended answer
  rubric?: string[];      // scoring rubric — what a strong answer covers
}

export interface InterviewResult {
  type: "interview_simulation";
  matchScore?: number;
  summary: string;
  questions: InterviewQuestion[];
}

export type CareerResult = CvTailoringResult | InterviewResult;
export type Status = "idle" | "loading" | "success" | "error";
