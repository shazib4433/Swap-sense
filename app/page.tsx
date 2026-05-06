"use client";

import { useEffect, useMemo, useState } from "react";
import foodsData from "@/data/foods.json";
import { Food, Goal, swapScore, getReasons } from "@/services/swapEngine";

export default function Page() {
  function resetAll() {
  // 1) storage
  localStorage.setItem("swapsense_streak", "0");
  localStorage.setItem("swapsense_frequent", "[]");

  // 2) UI state
  setStreak(0);
  setFoodName("");
  setGoal("balanced");
  setQuickMeal(false);
  setOriginalFood(null);
  setResults([]);

  // optional: keep demoMode as-is (or reset it too if you want)
  // setDemoMode(false);
}

  const FOODS = foodsData as Food[];

  const [demoMode, setDemoMode] = useState(false);
  const hour = new Date().getHours();
  const isEvening = demoMode || (hour >= 17 && hour <= 23);

  const [foodName, setFoodName] = useState("");
  const [goal, setGoal] = useState<Goal>("balanced");
  const [quickMeal, setQuickMeal] = useState(false);

  const [streak, setStreak] = useState(0);
  const [originalFood, setOriginalFood] = useState<Food | null>(null);
  const [results, setResults] = useState<
    (Food & { score: number; reasons: string[] })[]
  >([]);

  useEffect(() => {
    const s = Number(localStorage.getItem("swapsense_streak") || "0");
    setStreak(s);
  }, []);

  const suggestions = useMemo(() => FOODS.map((f) => f.name).sort(), [FOODS]);

  function findSwaps() {
    const query = foodName.trim();

    if (query.length < 2 || query.length > 40) {
      alert("Please enter a valid food name (2–40 characters).");
      return;
    }

    const original = FOODS.find(
      (f) => f.name.toLowerCase() === query.toLowerCase()
    );

    if (!original) {
      alert("Food not found. Try: Burger, Oats, Paneer Bowl...");
      return;
    }

    const ranked = FOODS.filter((f) => f.name !== original.name)
      .map((f) => ({
        ...f,
        score: swapScore(original, f, goal, quickMeal),
        reasons: getReasons(original, f, quickMeal),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    setOriginalFood(original);
    setResults(ranked);

    if (ranked.length === 0) {
      alert("No better swaps found for this item yet. Try another food.");
    }
  }

  function chooseSwap(chosenName: string) {
    const next = streak + 1;
    setStreak(next);
    localStorage.setItem("swapsense_streak", String(next));

    const freqRaw = localStorage.getItem("swapsense_frequent") || "[]";
    const freq: string[] = JSON.parse(freqRaw);
    if (!freq.includes(chosenName)) freq.push(chosenName);
    localStorage.setItem("swapsense_frequent", JSON.stringify(freq));

    alert(`Saved: ${chosenName} ✅  (Streak: ${next})`);
  }

  return (
    <main className="ss-bg">
      {/* Animated background layers */}
      <div className="ss-orb ss-orb1" />
      <div className="ss-orb ss-orb2" />
      <div className="ss-orb ss-orb3" />

      {/* Centered shell */}
      <div className="ss-shell">
        <div className="ss-app">
          <header className="ss-header">
            <h1 className="ss-title">SwapSense 🥗</h1>
            <p className="ss-subtitle">
              1-click healthier swaps using nutrition data + your goal + context.
            </p>

            {isEvening && (
              <p className="ss-nudge">
                Evening mode: cravings are common now — try lighter swaps to
                protect your streak ✅
              </p>
            )}
          </header>

          {/* Input card */}
          <section className="ss-card ss-pad">
            <label htmlFor="foodInput" className="ss-label">
              What are you about to eat?
            </label>

            <input
              id="foodInput"
              list="foods"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              placeholder="e.g., Burger"
              className="ss-input"
            />
            <datalist id="foods">
              {suggestions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>

            <div className="ss-row">
              <div className="ss-col">
                <label className="ss-label sm">Goal</label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as Goal)}
                  className="ss-select"
                  aria-label="Select goal"
                >
                  <option value="balanced">Balanced</option>
                  <option value="weight_loss">Weight loss</option>
                  <option value="muscle_gain">Muscle gain</option>
                </select>
              </div>

              <div className="ss-toggles">
                <label className="ss-check">
                  <input
                    id="quickMeal"
                    type="checkbox"
                    checked={quickMeal}
                    onChange={(e) => setQuickMeal(e.target.checked)}
                  />
                  <span>Quick meal</span>
                </label>

                <label className="ss-check">
                  <input
                    id="demoMode"
                    type="checkbox"
                    checked={demoMode}
                    onChange={(e) => setDemoMode(e.target.checked)}
                  />
                  <span>Demo mode</span>
                </label>
              </div>
            </div>

            <button onClick={findSwaps} className="ss-btn-primary">
              Find Healthier Swaps
            </button>

            <div className="ss-meta">
              Current streak: <b className="ss-streak">{streak}</b>
              <button
  type="button"
  className="ss-btn-ghost"
  onClick={resetAll}
>
  Reset
</button>
            </div>
          </section>

          {/* Original choice */}
          {originalFood && (
            <section className="ss-section">
              <h2 className="ss-h2">Original choice</h2>
              <div className="ss-card ss-pad">
                <div className="ss-strong">{originalFood.name}</div>
                <div className="ss-muted">
                  Calories: {originalFood.calories} • Protein:{" "}
                  {originalFood.protein}g • Fiber: {originalFood.fiber}g • Fat:{" "}
                  {originalFood.fat}g
                </div>
              </div>
            </section>
          )}

          {/* Top swaps */}
          {results.length > 0 && (
            <section className="ss-section">
              <h2 className="ss-h2">Top healthier swaps</h2>

              <div className="ss-stack">
                {results.map((r) => (
                  <div key={r.name} className="ss-card ss-pad ss-fadein">
                    <div className="ss-swapRow">
                      <div>
                        <div className="ss-strong">{r.name}</div>
                        <div className="ss-muted">
                          Calories: {r.calories} • Protein: {r.protein}g • Fiber:{" "}
                          {r.fiber}g • Fat: {r.fat}g
                        </div>
                        <div className="ss-score">SwapScore: {r.score}/100</div>

                        {/* Explainability (premium + judge-friendly) */}
                        <div className="ss-why">
                          Why: {r.reasons.join(" • ")}
                        </div>
                      </div>

                      <button
                        onClick={() => chooseSwap(r.name)}
                        className="ss-btn-outline"
                        aria-label={`Choose swap ${r.name}`}
                      >
                        Choose
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* CSS (embedded so you change only one file) */}
      <style jsx global>{`
        /* ===== Premium Background + Centering ===== */
        .ss-bg {
          position: relative;
          min-height: 100vh;
          overflow: hidden;
          background: radial-gradient(
              1200px 800px at 20% 10%,
              rgba(34, 197, 94, 0.22),
              transparent 60%
            ),
            radial-gradient(
              900px 700px at 90% 30%,
              rgba(59, 130, 246, 0.18),
              transparent 55%
            ),
            radial-gradient(
              800px 700px at 50% 90%,
              rgba(236, 72, 153, 0.14),
              transparent 55%
            ),
            #07090c;
        }

        /* subtle animated grid sheen */
        .ss-bg::before {
          content: "";
          position: absolute;
          inset: -40%;
          background: linear-gradient(
                to right,
                rgba(255, 255, 255, 0.03) 1px,
                transparent 1px
              ),
            linear-gradient(
              to bottom,
              rgba(255, 255, 255, 0.03) 1px,
              transparent 1px
            );
          background-size: 90px 90px;
          transform: rotate(12deg);
          opacity: 0.35;
          animation: ssGridFloat 18s linear infinite;
          pointer-events: none;
        }

        @keyframes ssGridFloat {
          0% {
            transform: translate3d(-2%, -2%, 0) rotate(12deg);
          }
          50% {
            transform: translate3d(2%, 2%, 0) rotate(12deg);
          }
          100% {
            transform: translate3d(-2%, -2%, 0) rotate(12deg);
          }
        }

        /* floating blobs */
        .ss-orb {
          position: absolute;
          width: 520px;
          height: 520px;
          border-radius: 999px;
          filter: blur(46px);
          opacity: 0.45;
          animation: ssOrbFloat 12s ease-in-out infinite;
          pointer-events: none;
        }
        .ss-orb1 {
          left: -180px;
          top: -160px;
          background: radial-gradient(
            circle at 30% 30%,
            rgba(34, 197, 94, 0.9),
            rgba(34, 197, 94, 0) 60%
          );
        }
        .ss-orb2 {
          right: -220px;
          top: 120px;
          background: radial-gradient(
            circle at 40% 40%,
            rgba(59, 130, 246, 0.85),
            rgba(59, 130, 246, 0) 60%
          );
          animation-delay: -3s;
        }
        .ss-orb3 {
          left: 18%;
          bottom: -260px;
          background: radial-gradient(
            circle at 40% 40%,
            rgba(236, 72, 153, 0.75),
            rgba(236, 72, 153, 0) 60%
          );
          animation-delay: -6s;
        }

        @keyframes ssOrbFloat {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          50% {
            transform: translate3d(40px, -30px, 0) scale(1.06);
          }
          100% {
            transform: translate3d(0, 0, 0) scale(1);
          }
        }

        /* Center container */
        .ss-shell {
          position: relative;
          z-index: 1;
          min-height: 100vh;
          display: grid;
          place-items: start center;
          padding: 34px 16px;
        }

        /* Glass app container */
        .ss-app {
          width: min(880px, 96vw);
          border-radius: 18px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(10, 12, 16, 0.62);
          box-shadow: 0 20px 70px rgba(0, 0, 0, 0.55);
          backdrop-filter: blur(14px);
          padding: 18px 18px 24px;
        }

        .ss-header {
          margin-bottom: 14px;
        }
        .ss-title {
          font-size: 30px;
          margin: 0;
          letter-spacing: 0.2px;
        }
        .ss-subtitle {
          color: rgba(255, 255, 255, 0.72);
          margin: 8px 0 0 0;
        }
        .ss-nudge {
          margin-top: 10px;
          color: #fbbf24;
        }

        /* Cards */
        .ss-card {
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.04);
          border-radius: 14px;
        }
        .ss-pad {
          padding: 14px;
        }

        .ss-section {
          margin-top: 16px;
        }
        .ss-h2 {
          font-size: 18px;
          margin: 0 0 10px 0;
        }

        /* Inputs */
        .ss-label {
          display: block;
          font-weight: 700;
          margin-bottom: 8px;
        }
        .ss-label.sm {
          font-weight: 650;
          margin-bottom: 6px;
        }

        .ss-input,
        .ss-select {
          width: 100%;
          padding: 12px 12px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(0, 0, 0, 0.35);
          color: #fff;
        }
        .ss-input::placeholder {
          color: rgba(255, 255, 255, 0.55);
        }

        /* Dropdown list visibility fix (Windows) */
        select option {
          background-color: #ffffff;
          color: #111111;
        }

        /* Layout row */
        .ss-row {
          display: flex;
          gap: 12px;
          margin-top: 12px;
          align-items: flex-end;
          flex-wrap: wrap;
        }
        .ss-col {
          flex: 1;
          min-width: 220px;
        }
        .ss-toggles {
          display: flex;
          gap: 14px;
          align-items: center;
          padding-bottom: 4px;
        }
        .ss-check {
          display: inline-flex;
          gap: 8px;
          align-items: center;
          color: rgba(255, 255, 255, 0.85);
          user-select: none;
        }

        /* Buttons */
        .ss-btn-primary {
          width: 100%;
          margin-top: 14px;
          padding: 12px;
          border-radius: 10px;
          background: linear-gradient(90deg, #16a34a, #22c55e);
          color: white;
          font-weight: 900;
          border: 0;
          cursor: pointer;
          transition: transform 0.08s ease, filter 0.15s ease;
        }
        .ss-btn-primary:hover {
          filter: brightness(1.05);
        }
        .ss-btn-primary:active {
          transform: scale(0.99);
        }

        .ss-btn-outline {
          padding: 10px 12px;
          border-radius: 10px;
          border: 1px solid rgba(34, 197, 94, 0.85);
          background: rgba(0, 0, 0, 0.25);
          color: #86efac;
          cursor: pointer;
          height: 42px;
          white-space: nowrap;
        }

        .ss-btn-ghost {
          margin-left: 10px;
          padding: 6px 10px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(0, 0, 0, 0.25);
          color: rgba(255, 255, 255, 0.85);
          cursor: pointer;
        }

        .ss-meta {
          margin-top: 12px;
          color: rgba(255, 255, 255, 0.8);
          display: flex;
          align-items: center;
        }
        .ss-streak {
          color: #4ade80;
        }

        /* Swap cards */
        .ss-stack {
          display: grid;
          gap: 10px;
        }
        .ss-swapRow {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: flex-start;
        }
        .ss-strong {
          font-weight: 900;
        }
        .ss-muted {
          color: rgba(255, 255, 255, 0.72);
          margin-top: 6px;
        }
        .ss-score {
          color: #4ade80;
          margin-top: 8px;
          font-weight: 800;
        }
        .ss-why {
          color: rgba(255, 255, 255, 0.68);
          margin-top: 8px;
        }

        /* Nice fade-in */
        .ss-fadein {
          animation: ssFadeUp 0.45s ease both;
        }
        @keyframes ssFadeUp {
          from {
            opacity: 0;
            transform: translate3d(0, 10px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        /* Focus outlines (accessibility) */
        button:focus,
        input:focus,
        select:focus {
          outline: 2px solid #22c55e;
          outline-offset: 2px;
        }
      `}</style>
    </main>
  );
}
