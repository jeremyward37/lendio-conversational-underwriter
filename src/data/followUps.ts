// Currently the follow-up question text is embedded directly in the scoring flags (see
// scoring.ts). This module exists as the spec's named seam in case follow-ups need to be
// extracted, A/B tested, or localized later.

export interface FollowUp {
  flagId: string;
  question: string;
}

export const followUps: FollowUp[] = [
  {
    flagId: "tri-loose",
    question:
      "When you said your typical month is around that amount — are there months that look very different? What does a slow month look like?",
  },
  {
    flagId: "tri-diverged",
    question:
      "Help me square these numbers — your typical-month revenue and your typical ticket × volume don't quite line up. Can you walk me through how a normal month actually works?",
  },
  {
    flagId: "emp-rev-yellow",
    question:
      "Your headcount and revenue suggest your margin profile is unusual for your industry — can you walk me through where your costs go?",
  },
  {
    flagId: "emp-rev-red",
    question:
      "It looks like your employee count and revenue might imply a pretty unusual margin — can you tell me more about how the numbers work in your business?",
  },
  {
    flagId: "rent-rev-yellow",
    question:
      "Your rent looks high relative to revenue — has your space or your revenue changed meaningfully recently?",
  },
  {
    flagId: "debt-yellow",
    question:
      "What does a comfortable monthly payment look like to you, given everything else you're already paying?",
  },
];
