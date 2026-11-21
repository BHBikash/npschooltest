// Labels and time formatting for the class routine table, in English and Bengali.

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export const toBnDigits = (value) => String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

const BN_ORDINALS = {
  1: "১ম",
  2: "২য়",
  3: "৩য়",
  4: "৪র্থ",
  5: "৫ম",
  6: "৬ষ্ঠ",
  7: "৭ম",
  8: "৮ম",
  9: "৯ম",
  10: "১০ম"
};

const enOrdinal = (n) => {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
};

// "1st Hour" / "১ম ঘন্টা"
export const periodLabel = (n, lang) =>
  lang === "bn" ? `${BN_ORDINALS[n] || `${toBnDigits(n)}তম`} ঘন্টা` : `${enOrdinal(n)} Hour`;

export const breakLabel = (lang) => (lang === "bn" ? "বিরতি" : "Break");

// Period numbers skip break slots: [1, 2, 3, 4, 5, null, 6, 7, 8]
export const periodNumbers = (slots) => {
  let count = 0;
  return slots.map((slot) => (slot.isBreak ? null : ++count));
};

// "13:10" -> "1:10" (12-hour clock, no AM/PM, like the printed routine)
export const formatTime = (value, lang) => {
  if (!value) return "";
  const [h, m] = value.split(":");
  const hour12 = parseInt(h, 10) % 12 || 12;
  const text = `${hour12}:${m}`;
  return lang === "bn" ? toBnDigits(text) : text;
};

export const formatTimeRange = (start, end, lang) => `${formatTime(start, lang)}–${formatTime(end, lang)}`;
