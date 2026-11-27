import { esc, formatNumber, displayDate } from "./html.mjs";

const CELL = 10;
const GAP = 3;
const LEFT = 34;
const TOP = 22;

const INK_ALPHA = [0, 0.16, 0.32, 0.55, 0.82];
const ACCENT_RGB = "182,166,242";

function monthName(date) {
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
  });
}

export function contributionSvg(data) {
  if (!data || !Array.isArray(data.weeks) || data.weeks.length === 0) {
    return `<p class="muted">Contribution snapshot unavailable.</p>`;
  }
  const weeks = data.weeks;
  const width = LEFT + weeks.length * (CELL + GAP) - GAP;
  const height = TOP + 7 * (CELL + GAP) - GAP;
  const total = Number(data.totalPersonal || 0) + Number(data.totalWork || 0);

  let marks = "";
  let labels = "";
  let lastMonth = "";
  weeks.forEach((week, w) => {
    const days = week.days || [];
    const first = days[0]?.date;
    const m = first ? monthName(first) : "";
    if (m && m !== lastMonth && w < weeks.length - 2) {
      labels += `<text x="${LEFT + w * (CELL + GAP)}" y="12" class="cal-month">${esc(m)}</text>`;
      lastMonth = m;
    }
    days.forEach((day, d) => {
      const x = LEFT + w * (CELL + GAP);
      const y = TOP + d * (CELL + GAP);
      const p = Number(day.personal || 0);
      const wk = Number(day.work || 0);
      const pl = Math.min(4, Math.max(0, Number(day.personalLevel || 0)));
      const wl = Math.min(4, Math.max(0, Number(day.workLevel || 0)));
      const fill = p > 0 ? `rgba(${ACCENT_RGB},${INK_ALPHA[pl]})` : "rgba(255,255,255,0.07)";
      marks += `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="1" fill="${fill}"/>`;
      if (wk > 0) {
        const opacity = 0.55 + wl * 0.09;
        marks += `<rect x="${x + 0.5}" y="${y + 0.5}" width="${CELL - 1}" height="${CELL - 1}" rx="1" fill="rgba(${ACCENT_RGB},0.08)" stroke="rgba(${ACCENT_RGB},${opacity})" stroke-width="1.2"/>`;
      }
    });
  });

  for (const [d, label] of [
    [1, "Mon"],
    [3, "Wed"],
    [5, "Fri"],
  ]) {
    labels += `<text x="0" y="${TOP + d * (CELL + GAP) + 8}" class="cal-day">${label}</text>`;
  }

  return `<div class="ledger">
  <div class="ledger-head">
    <div>
      <p class="ledger-total">${formatNumber(total)} <span>contributions</span></p>
    </div>
    <div class="ledger-legend">
      <span><i class="swatch swatch-personal"></i>${formatNumber(data.totalPersonal)} personal</span>
      <span><i class="swatch swatch-work"></i>${formatNumber(data.totalWork)} work</span>
    </div>
  </div>
  <div class="ledger-canvas">
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(
      `${formatNumber(total)} GitHub contributions in the last year, ${formatNumber(
        data.totalPersonal,
      )} personal and ${formatNumber(data.totalWork)} work`,
    )}">
      ${labels}
      ${marks}
    </svg>
  </div>
  <p class="ledger-note">Static snapshot from ${displayDate(data.generatedAt)}</p>
</div>`;
}
