import React from "react";
export function Logo() {
  return (
    <svg
      width="66"
      height="42"
      viewBox="0 0 88 50"
      fill="none"
      aria-label="TCS"
    >
      <defs>
        <linearGradient id="logo" x1="0" x2="1" y1=".1" y2=".6">
          <stop stopColor="#ff7716" />
          <stop offset=".27" stopColor="#f33a5b" />
          <stop offset=".56" stopColor="#da048b" />
          <stop offset=".83" stopColor="#7d2ae8" />
          <stop offset="1" stopColor="#3167ee" />
        </linearGradient>
      </defs>
      <path
        d="M5 17H23M14 7V34C14 47 25 44 29 32C34 15 44 12 53 19M30 29C27 45 48 50 56 29C62 14 71 13 80 18M81 18C68 11 57 21 69 27L75 30C89 36 74 50 60 40"
        stroke="url(#logo)"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  );
}
const sheets = [
  [
    [0, 342, 360, 312, 461, -40, 745, 40, 903, 85, 996, 248, 1220, 8],
    [0, 355, 415, 279, 531, 146, 748, 189, 917, 220, 1022, -48, 1220, -101],
    ["#b3cfff", "#867dff", "#b94bfc", "#ff77ba", "#ff9553"],
  ],
  [
    [0, 82, 340, 35, 524, 466, 872, 142, 1017, 6, 1030, -21, 1220, -65],
    [0, 211, 303, 223, 597, 357, 846, 171, 1005, 55, 1035, 20, 1220, 165],
    ["#e1ebff", "#b491ff", "#6227f7", "#e51ab7", "#ff6869"],
  ],
  [
    [0, 254, 255, 388, 478, 41, 798, 170, 980, 241, 999, 348, 1220, 170],
    [0, 361, 289, 297, 497, 311, 775, 225, 1020, 151, 1039, 49, 1220, 12],
    ["#c8eaff", "#499eff", "#4832fa", "#af24fc", "#ff2893"],
  ],
  [
    [0, 308, 430, 372, 572, 32, 905, 245, 1014, 315, 1165, 332, 1220, 301],
    [0, 393, 459, 269, 578, 144, 870, 273, 1002, 332, 1132, 126, 1220, 78],
    ["#8adfff", "#58acff", "#5553ff", "#8824fa", "#fe41ba"],
  ],
] as [number[], number[], string[]][];
export const Art = React.memo(function Art() {
  return (
    <svg
      className="art"
      viewBox="0 0 1200 320"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="fade">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".3" stopColor="white" stopOpacity=".12" />
          <stop offset=".78" stopColor="white" />
        </linearGradient>
        <mask id="opacity">
          <rect width="1200" height="320" fill="url(#fade)" />
        </mask>
      </defs>
      <g mask="url(#opacity)">
        {sheets.map(([a, b, colors], k) => {
          function line(t: number, rev = false) {
            let p = a.map((n, i) => +(n + (b[i] - n) * t).toFixed(2));
            if (rev)
              p = p.flatMap((_, i) =>
                i % 2 ? [] : p.slice(p.length - i - 2, p.length - i),
              );
            return (
              (rev ? "L" : "M") +
              p.slice(0, 2).join(" ") +
              " C" +
              p.slice(2).join(" ")
            );
          }
          return (
            <g key={k}>
              <defs>
                <linearGradient id={"silk" + k}>
                  {colors.map((c, i) => (
                    <stop
                      key={c}
                      offset={[0, 0.46, 0.69, 0.84, 1][i]}
                      stopColor={c}
                    />
                  ))}
                </linearGradient>
              </defs>
              {Array.from({ length: 70 }, (_, i) => (
                <path
                  key={i}
                  d={line(i / 70) + line((i + 1) / 70, true) + "Z"}
                  fill={"url(#silk" + k + ")"}
                  stroke={"url(#silk" + k + ")"}
                  strokeWidth=".65"
                  opacity={0.24 + 0.68 * Math.cos((i / 70) * 2.2) ** 2}
                />
              ))}
              {Array.from({ length: 36 }, (_, i) => (
                <path
                  key={i}
                  d={line(i / 35)}
                  stroke="white"
                  opacity={0.5 - i * 0.009}
                  fill="none"
                  strokeWidth=".78"
                />
              ))}
            </g>
          );
        })}
      </g>
    </svg>
  );
});
