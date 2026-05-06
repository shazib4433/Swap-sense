export type Food = {
  name: string;
  calories: number;
  protein: number;
  fiber: number;
  fat: number;
  prepTime: "fast" | "medium" | "slow";
};

export type Goal = "weight_loss" | "muscle_gain" | "balanced";

export function swapScore(original: Food, candidate: Food, goal: Goal, quickMeal: boolean) {
  let score = 0;

  // Baseline improvements
  if (candidate.calories < original.calories) score += 12;
  if (candidate.protein > original.protein) score += 12;
  if (candidate.fiber > original.fiber) score += 10;
  if (candidate.fat < original.fat) score += 6;

  // Goal weighting
  if (goal === "weight_loss") {
    if (candidate.calories < original.calories) score += 8;
    if (candidate.fiber > original.fiber) score += 6;
  } else if (goal === "muscle_gain") {
    if (candidate.protein > original.protein) score += 10;
  } else {
    score += 2; // balanced
  }

  // Context bonus
  if (quickMeal && candidate.prepTime === "fast") score += 5;

  return score;
}
export function getReasons(original: Food, candidate: Food, quickMeal: boolean) {
  const reasons: string[] = [];

  if (candidate.calories < original.calories) reasons.push("Lower calories");
  if (candidate.protein > original.protein) reasons.push("Higher protein");
  if (candidate.fiber > original.fiber) reasons.push("Higher fiber");
  if (candidate.fat < original.fat) reasons.push("Lower fat");
  if (quickMeal && candidate.prepTime === "fast") reasons.push("Fast to prepare");

  return reasons.length ? reasons : ["Better overall balance"];
}
