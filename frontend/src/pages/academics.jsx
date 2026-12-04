import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import api from "../services/api";
import { STAGES } from "../utils/academicstructure";
import { periodLabel, breakLabel, formatTimeRange, periodNumbers } from "../utils/periodlabels";

const typeColor = {
  holiday: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  exam: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  event: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  other: "bg-border-light/30 text-text-light dark:text-text-dark"
};

const typeLabel = {
  holiday: { en: "Holiday", bn: "ছুটি" },
  exam: { en: "Exam", bn: "পরীক্ষা" },
  event: { en: "Event", bn: "ইভেন্ট" },
  other: { en: "Other", bn: "অন্যান্য" }
};

const text = {
  en: { routine: "Class Routine", calendar: "Academic Calendar", classCol: "Class" },
  bn: { routine: "ক্লাস রুটিন", calendar: "একাডেমিক ক্যালেন্ডার", classCol: "শ্রেণি" }
};

const borderClass = "border border-border-light dark:border-border-dark";

const Academics = () => {
  const { t } = useTranslation();
  const { lang, pick } = useLanguage();
  const fontClass = lang === "bn" ? "font-bengali" : "";
  const locale = lang === "bn" ? "bn-BD" : "en-GB";
  const labels = text[lang] || text.en;

  // Routine text is stored in both languages; show the current one, or whichever is filled in
  const pickAny = (field) => field?.[lang] || field?.en || field?.bn || "";

  const thisYear = new Date().getFullYear();
  const [activeStage, setActiveStage] = useState(STAGES[0].value);
  const [routine, setRoutine] = useState({ slots: [], rows: [] });
  const [routineLoading, setRoutineLoading] = useState(true);
  const [year, setYear] = useState(thisYear);
  const [entries, setEntries] = useState([]);
  const [calendarLoading, setCalendarLoading] = useState(true);

  const yearOptions = Array.from({ length: 6 }, (_, i) => thisYear - 1 + i);

  useEffect(() => {
    setRoutineLoading(true);
    api
      .get("/routine", { params: { stage: activeStage } })
      .then((res) => setRoutine({ slots: res.data.slots || [], rows: res.data.rows || [] }))
      .catch(() => setRoutine({ slots: [], rows: [] }))
      .finally(() => setRoutineLoading(false));
  }, [activeStage]);

  useEffect(() => {
    setCalendarLoading(true);
    api
      .get("/calendar", { params: { year } })
      .then((res) => setEntries(res.data))
      .catch(() => setEntries([]))
      .finally(() => setCalendarLoading(false));
  }, [year]);

  const numbers = periodNumbers(routine.slots);
  const hasRoutine = routine.slots.length > 0 && routine.rows.length > 0;

  // Calendar: this stage's entries (plus "all stages"), grouped by the month they start in
  const stageEntries = entries.filter((e) => e.stage === "all" || e.stage === activeStage);
  const months = [];
  stageEntries.forEach((entry) => {
    const month = new Date(entry.dateFrom).getUTCMonth();
    let group = months.find((g) => g.month === month);
    if (!group) {
      group = { month, items: [] };
      months.push(group);
    }
    group.items.push(entry);
  });

  const monthName = (month) =>
    new Date(Date.UTC(year, month, 1)).toLocaleDateString(locale, { month: "long", timeZone: "UTC" });

  const shortDate = (value) =>
    new Date(value).toLocaleDateString(locale, { day: "numeric", month: "short", timeZone: "UTC" });

  const dateText = (entry) =>
    entry.dateTo && entry.dateTo.substring(0, 10) !== entry.dateFrom.substring(0, 10)
      ? `${shortDate(entry.dateFrom)} – ${shortDate(entry.dateTo)}`
      : shortDate(entry.dateFrom);

  const selectClass =
    "border border-border-light dark:border-border-dark rounded px-3 py-1.5 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark text-small";

  return (
    <div className={`max-w-7xl mx-auto p-6 ${fontClass}`}>
      <h1 className={`text-h1 text-primary dark:text-primary-light mb-6 text-center ${fontClass}`}>
        {t("nav.academics")}
      </h1>

      {/* Stage tabs — apply to both the routine and the calendar below */}
      <div className="flex justify-center gap-2 mb-8 flex-wrap">
        {STAGES.map((s) => (
          <button
            key={s.value}
            onClick={() => setActiveStage(s.value)}
            className={`text-small px-4 py-1.5 rounded transition-colors ${
              activeStage === s.value
                ? "bg-primary dark:bg-primary-light text-white dark:text-background-dark"
                : "border border-border-light dark:border-border-dark text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light"
            }`}
          >
            {lang === "bn" ? s.bn : s.en}
          </button>
        ))}
      </div>

      {/* Class routine table */}
      <section className="mb-12">
        <h2 className={`text-h2 text-primary dark:text-primary-light mb-4 text-center ${fontClass}`}>
          {labels.routine}
        </h2>

        {routineLoading && (
          <p className="text-small text-text-muted-light dark:text-text-muted-dark text-center">{t("common.loading")}</p>
        )}

        {!routineLoading && !hasRoutine && (
          <p className="text-small text-text-muted-light dark:text-text-muted-dark text-center">{t("common.noData")}</p>
        )}

        {!routineLoading && hasRoutine && (
          <div className={`overflow-x-auto bg-surface-light dark:bg-surface-dark rounded-lg ${borderClass}`}>
            <table className="min-w-full border-collapse text-small">
              <thead>
                <tr>
                  <th
                    className={`sticky left-0 z-10 bg-background-light dark:bg-background-dark ${borderClass} px-3 py-2 text-left text-text-light dark:text-text-dark whitespace-nowrap`}
                  >
                    {labels.classCol}
                  </th>
                  {routine.slots.map((slot, i) => (
                    <th
                      key={i}
                      className={`bg-background-light dark:bg-background-dark ${borderClass} px-3 py-2 text-center whitespace-nowrap`}
                    >
                      <div className="text-text-light dark:text-text-dark">
                        {slot.isBreak ? breakLabel(lang) : periodLabel(numbers[i], lang)}
                      </div>
                      <div className="font-normal text-text-muted-light dark:text-text-muted-dark">
                        {formatTimeRange(slot.startTime, slot.endTime, lang)}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {routine.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    <th
                      scope="row"
                      className={`sticky left-0 z-10 bg-surface-light dark:bg-surface-dark ${borderClass} px-3 py-2 text-left font-medium text-text-light dark:text-text-dark whitespace-nowrap`}
                    >
                      {pickAny(row.label)}
                    </th>

                    {routine.slots.map((slot, i) => {
                      if (slot.isBreak) {
                        // The break column is one tall cell spanning every row
                        if (rowIndex > 0) return null;
                        return (
                          <td
                            key={i}
                            rowSpan={routine.rows.length}
                            className={`${borderClass} bg-background-light dark:bg-background-dark px-3 py-2 text-center align-middle font-medium text-text-light dark:text-text-dark`}
                          >
                            {breakLabel(lang)}
                          </td>
                        );
                      }

                      const cell = row.cells?.[i] || {};
                      return (
                        <td key={i} className={`${borderClass} px-3 py-2 text-center align-top min-w-[130px]`}>
                          <div className="font-medium text-text-light dark:text-text-dark">{pickAny(cell.subject)}</div>
                          <div className="text-text-muted-light dark:text-text-muted-dark">{pickAny(cell.teacher)}</div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Academic calendar */}
      <section className="max-w-3xl mx-auto">
        <div className="flex items-center justify-center gap-3 mb-4 flex-wrap">
          <h2 className={`text-h2 text-primary dark:text-primary-light ${fontClass}`}>{labels.calendar}</h2>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className={selectClass}>
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {lang === "bn" ? new Intl.NumberFormat("bn-BD", { useGrouping: false }).format(y) : y}
              </option>
            ))}
          </select>
        </div>

        {calendarLoading && (
          <p className="text-small text-text-muted-light dark:text-text-muted-dark text-center">{t("common.loading")}</p>
        )}

        {!calendarLoading && months.length === 0 && (
          <p className="text-small text-text-muted-light dark:text-text-muted-dark text-center">{t("common.noData")}</p>
        )}

        <div className="flex flex-col gap-5">
          {months.map((group) => (
            <div
              key={group.month}
              className={`bg-surface-light dark:bg-surface-dark rounded-lg overflow-hidden ${borderClass}`}
            >
              <h3
                className={`text-h3 text-primary dark:text-primary-light px-4 py-2 border-b border-border-light dark:border-border-dark ${fontClass}`}
              >
                {monthName(group.month)}
              </h3>
              <div className="divide-y divide-border-light dark:divide-border-dark">
                {group.items.map((entry) => (
                  <div key={entry._id} className="px-4 py-2 flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex gap-3 items-baseline">
                      <span className="text-small text-text-muted-light dark:text-text-muted-dark whitespace-nowrap w-32 shrink-0">
                        {dateText(entry)}
                      </span>
                      <span className="text-small text-text-light dark:text-text-dark">{pick(entry.title)}</span>
                    </div>
                    <span className={`text-small px-2 py-0.5 rounded ${typeColor[entry.type] || ""}`}>
                      {(typeLabel[entry.type] || typeLabel.other)[lang === "bn" ? "bn" : "en"]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Academics;
