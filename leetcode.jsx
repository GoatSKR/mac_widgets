// LeetCode heatmap widget for Übersicht
// Last 3 months, one block per month. Glass look, auto light/dark, hover tooltip.

// ============================ CONFIG ============================
const USERNAME = "<YOUR_USER_NAME>";
const MONTHS_BACK = 2;            // current month + 2 previous = 3 months
const POSITION = { left: 19, top: 415 };
const CELL = 14.6;                // cell size (px)
const GAP = 4;                    // gap between cells (px)
const MONTH_GAP = 16;             // gap between month blocks (px)
// ================================================================

export const refreshFrequency = 1000 * 60 * 30; // every 30 min

const query = JSON.stringify({
  query:
    "query u($username:String!){matchedUser(username:$username){userCalendar{submissionCalendar}}}",
  variables: { username: USERNAME },
});

export const command = `curl -s --max-time 20 -X POST https://leetcode.com/graphql \
  -H 'Content-Type: application/json' \
  -H 'Referer: https://leetcode.com' \
  -H 'User-Agent: Mozilla/5.0' \
  -d '${query}'`;

// ---------- styles (theme-aware via CSS variables) ----------
export const className = `
  left: ${POSITION.left}px;
  top: ${POSITION.top}px;
  padding: 14px 18px 12px;
  border-radius: 16px;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif;

  /* ---- Light theme (default) ---- */
  --glass-bg: rgba(255, 255, 255, 0.55);
  --glass-border: rgba(255, 255, 255, 0.65);
  --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  --text: rgba(60, 60, 67, 0.65);
  --streak: #1f9d3a;
  --l0: rgba(0, 0, 0, 0.07);
  --l1: #9be9a8;
  --l2: #40c463;
  --l3: #30a14e;
  --l4: #216e39;
  --today-ring: rgba(60, 60, 67, 0.55);
  --tip-bg: rgba(36, 41, 47, 0.96);
  --tip-text: #ffffff;

  /* ---- Dark theme ---- */
  @media (prefers-color-scheme: dark) {
    --glass-bg: rgba(30, 30, 32, 0.45);
    --glass-border: rgba(255, 255, 255, 0.14);
    --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
    --text: rgba(235, 235, 245, 0.62);
    --streak: #39d353;
    --l0: rgba(255, 255, 255, 0.09);
    --l1: #0e4429;
    --l2: #006d32;
    --l3: #26a641;
    --l4: #39d353;
    --today-ring: rgba(235, 235, 245, 0.6);
    --tip-bg: rgba(58, 62, 68, 0.97);
    --tip-text: #ffffff;
  }

  background: var(--glass-bg);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow);
  color: var(--text);

  .header {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    margin-bottom: 10px;
  }
  .streak {
    color: var(--streak);
    font-weight: 600;
  }
  .months {
    display: flex;
    gap: ${MONTH_GAP}px;
  }
  .weeks {
    display: flex;
    gap: ${GAP}px;
  }
  .week {
    display: flex;
    flex-direction: column;
    gap: ${GAP}px;
  }
  .cell {
    position: relative;
    width: ${CELL}px;
    height: ${CELL}px;
    border-radius: 4px;
    box-sizing: border-box;
  }
  .empty { background: transparent; }
  .l0 { background: var(--l0); }
  .l1 { background: var(--l1); }
  .l2 { background: var(--l2); }
  .l3 { background: var(--l3); }
  .l4 { background: var(--l4); }
  .today { box-shadow: inset 0 0 0 1.5px var(--today-ring); }

  /* ---- Hover tooltip ---- */
  .cell[data-tip]:hover { z-index: 100; }
  .cell[data-tip]:hover::after {
    content: attr(data-tip);
    position: absolute;
    bottom: calc(100% + 8px);
    left: 50%;
    transform: translateX(-50%);
    padding: 6px 10px;
    border-radius: 6px;
    background: var(--tip-bg);
    color: var(--tip-text);
    font-size: 12px;
    line-height: 1.2;
    white-space: nowrap;
    pointer-events: none;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3);
  }
  .cell[data-tip]:hover::before {
    content: "";
    position: absolute;
    bottom: calc(100% + 3px);
    left: 50%;
    transform: translateX(-50%);
    border: 5px solid transparent;
    border-top-color: var(--tip-bg);
    border-bottom: 0;
    pointer-events: none;
  }

  .label {
    text-align: center;
    font-size: 12px;
    margin-top: 8px;
  }
  .msg {
    font-size: 12px;
    padding: 8px 4px;
  }
`;

// ---------- helpers ----------
const DAY = 86400000;
const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONTH_FULL = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const tipFor = (ts, count) => {
  const d = new Date(ts);
  const n = count === 0 ? "No" : count;
  return `${n} submission${count === 1 ? "" : "s"} on ${MONTH_FULL[d.getUTCMonth()]} ${ordinal(d.getUTCDate())}.`;
};

const levelFor = (n) => {
  if (n <= 0) return 0;
  if (n === 1) return 1;
  if (n <= 3) return 2;
  if (n <= 6) return 3;
  return 4;
};

const getToday = () => {
  const t = new Date();
  return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
};

// One block per month; each block is a list of week columns (7 slots each).
// A slot is null when the day belongs to another month or is in the future.
const buildMonths = (calendar, today) => {
  const t = new Date(today);
  const months = [];

  for (let i = MONTHS_BACK; i >= 0; i--) {
    const first = Date.UTC(t.getUTCFullYear(), t.getUTCMonth() - i, 1);
    const fd = new Date(first);
    const monthEnd = Date.UTC(fd.getUTCFullYear(), fd.getUTCMonth() + 1, 0);
    const last = Math.min(monthEnd, today);

    const weeks = [];
    const startWeek = first - fd.getUTCDay() * DAY; // Sunday on/before the 1st

    for (let ws = startWeek; ws <= last; ws += 7 * DAY) {
      const days = [];
      for (let d = 0; d < 7; d++) {
        const ts = ws + d * DAY;
        if (ts < first || ts > last) {
          days.push(null);
        } else {
          const count = calendar[String(ts / 1000)] || 0;
          days.push({ ts, count, tip: tipFor(ts, count), isToday: ts === today });
        }
      }
      weeks.push(days);
    }
    months.push({ label: MONTH_NAMES[fd.getUTCMonth()], weeks });
  }
  return months;
};

const currentStreak = (calendar, today) => {
  let streak = 0;
  let ts = today;
  if (!calendar[String(ts / 1000)]) ts -= DAY; // today not done yet -> count from yesterday
  while (calendar[String(ts / 1000)] > 0) { streak++; ts -= DAY; }
  return streak;
};

// ---------- render ----------
const Message = ({ text }) => <div className="msg">{text}</div>;

export const render = ({ output, error }) => {
  if (error) return <Message text={`Error: ${error}`} />;
  if (!output) return <Message text="Loading LeetCode…" />;

  let calendar = {};
  try {
    const json = JSON.parse(output);
    const raw = json?.data?.matchedUser?.userCalendar?.submissionCalendar;
    if (!raw) return <Message text="User not found or no data returned." />;
    calendar = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch (e) {
    return <Message text="Couldn't parse LeetCode response." />;
  }

  const today = getToday();
  const months = buildMonths(calendar, today);
  const streak = currentStreak(calendar, today);

  return (
    <div style={{ display: "inline-block" }}>
      <div className="header">
        <span>@{USERNAME}</span>
        <span className="streak">{streak} day streak</span>
      </div>

      <div className="months">
        {months.map((m) => (
          <div key={m.label}>
            <div className="weeks">
              {m.weeks.map((week, wi) => (
                <div className="week" key={wi}>
                  {week.map((day, di) =>
                    day ? (
                      <div
                        key={di}
                        className={`cell l${levelFor(day.count)}${day.isToday ? " today" : ""}`}
                        data-tip={day.tip}
                      />
                    ) : (
                      <div key={di} className="cell empty" />
                    )
                  )}
                </div>
              ))}
            </div>
            <div className="label">{m.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};