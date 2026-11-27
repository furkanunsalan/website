import { createHash } from "node:crypto";

export function esc(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function attrs(obj = {}) {
  return Object.entries(obj)
    .filter(([, v]) => v !== false && v !== null && v !== undefined && v !== "")
    .map(([k, v]) => (v === true ? k : `${k}="${esc(v)}"`))
    .join(" ");
}

export function hash(value, len = 8) {
  return createHash("sha256").update(value).digest("hex").slice(0, len);
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function monthYear(value) {
  if (!value) return "Present";
  const [y, m] = String(value).slice(0, 7).split("-").map(Number);
  if (!y || !m) return String(value);
  return `${MONTHS[m - 1]} ${y}`;
}

export function dateRange(start, end) {
  return `${monthYear(start)} to ${monthYear(end)}`;
}

export function displayDate(value) {
  if (!value) return "";
  const [y, m, d] = String(value).slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return String(value);
  return `${String(d).padStart(2, "0")} ${MONTHS[m - 1]} ${y}`;
}

export function readingTime(markdown = "") {
  const words = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`[\]()!-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-US");
}

export function stripTags(value = "") {
  return String(value).replace(/<[^>]*>/g, "");
}
