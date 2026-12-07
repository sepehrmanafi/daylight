import React from "react";
import "./introMotion.css";

/*
 * A small, one-time burst of sparks that flies out from the center of an
 * illustration. Used on phone intro slides and on questionnaire posters to
 * react to a real change (new slide, new step, new theme). Pure decoration,
 * aria-hidden, and switched off for reduced motion in introMotion.css.
 */

const DEFAULT_COLORS = ["#f6c86a", "#f08a6c", "#9a8fe0", "#8fcaa0", "#fffdf6"];

export default function SparkBurst({ count = 12, colors = DEFAULT_COLORS }) {
  return (
    <span className="spark-burst" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const angle = (360 / count) * i + (i % 2 ? 9 : -6);
        const dist = 120 + ((i * 37) % 4) * 14;
        return (
          <i
            key={i}
            className={i % 3 === 0 ? "spark-burst__bar" : ""}
            style={{
              "--a": `${angle}deg`,
              "--d": `${dist}px`,
              "--c": colors[i % colors.length],
              "--delay": `${(i % 4) * 35}ms`,
            }}
          />
        );
      })}
    </span>
  );
}
