// Archive data helpers. Everything is derived from values the project really stores,
// never invented: when a value is missing, it is treated as unknown.

const MONTH = /(měsíc|mesic|miesiąc|miesiac|month)/i;
const WEEK = /(týden|tyden|týdn|tygod|week)/i;
const DAY = /(den|dní|dni|dzień|dzien|day)/i;

// Turns free text like "2-4 weeks", "3 měsíce" or "do 30 dnů" into weeks.
export const parseWeeks = (text) => {
  if (!text) return null;
  const value = String(text).toLowerCase();
  const range = value.match(/(\d+)\s*[-–]\s*(\d+)/);
  const single = value.match(/(\d+)/);
  const number = range ? Number(range[2]) : single ? Number(single[1]) : null;
  if (number === null || !isFinite(number)) return null;
  if (MONTH.test(value)) return Math.round(number * 4.33);
  if (WEEK.test(value)) return number;
  if (DAY.test(value)) return Math.max(1, Math.round(number / 7));
  return null;
};

export const speedBucket = (text) => {
  const weeks = parseWeeks(text);
  if (weeks === null) return "unknown";
  if (weeks <= 4) return "fast";
  if (weeks <= 13) return "mid";
  return "slow";
};

export const costBucket = (cost) => {
  const value = Number(cost);
  if (!value || !isFinite(value)) return "unknown";
  if (value < 25000) return "low";
  if (value <= 100000) return "mid";
  return "high";
};

export const progressOf = (session) => {
  const steps = session.roadmap || [];
  return { done: steps.filter((step) => step.done).length, total: steps.length };
};

export const defaultFilters = {
  difficulty: "all",
  cost: "all",
  speed: "all",
  sort: "newest",
};

export const matchesFilters = (session, filters) =>
  (filters.difficulty === "all" || session.difficulty === filters.difficulty) &&
  (filters.cost === "all" || costBucket(session.cost_estimate) === filters.cost) &&
  (filters.speed === "all" || speedBucket(session.time_to_first_sale) === filters.speed);

export const sortSessions = (sessions, sort) => {
  const list = [...sessions];
  if (sort === "cheapest") {
    return list.sort(
      (a, b) => (Number(a.cost_estimate) || Infinity) - (Number(b.cost_estimate) || Infinity)
    );
  }
  if (sort === "profit") {
    return list.sort((a, b) => (Number(b.profit_potential) || 0) - (Number(a.profit_potential) || 0));
  }
  if (sort === "score") {
    return list.sort(
      (a, b) => (Number(b.scores?.total) || 0) - (Number(a.scores?.total) || 0)
    );
  }
  if (sort === "progress") {
    return list.sort((a, b) => {
      const aProgress = progressOf(a);
      const bProgress = progressOf(b);
      const aRatio = aProgress.total ? aProgress.done / aProgress.total : 0;
      const bRatio = bProgress.total ? bProgress.done / bProgress.total : 0;
      return bRatio - aRatio;
    });
  }
  return list.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
};