// GitHub contributions heatmap widget for Übersicht
// Last 3 months, one block per month. Glass look, auto light/dark, hover tooltip.

// ============================ CONFIG ============================
const USERNAME = "<YOUR_USER_NAME>";
const MONTHS_BACK = 2;            // current month + 2 previous = 3 months
const POSITION = { left: 19, top: 625 };
const CELL = 14.6;                  // cell size (px)
const GAP = 4;                    // gap between cells (px)
const MONTH_GAP = 16;             // gap between month blocks (px)
// ================================================================

export const refreshFrequency = 1000 * 60 * 10; // every 10 min

// Explicit date range + cache buster so we always get fresh data (macOS `date`)
export const command = `curl -s --max-time 20 -L \
  -H 'User-Agent: Mozilla/5.0' \
  -H 'Cache-Control: no-cache' \
  "https://github.com/users/${USERNAME}/contributions?from=$(date -v1d -v-${MONTHS_BACK}m +%Y-%m-%d)&to=$(date +%Y-%m-%d)&_=$(date +%s)"`;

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

  /* ---- Hover tooltip (GitHub style) ---- */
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

const getToday = () => {
  const t = new Date();
  return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
};

const keyOf = (ts) => new Date(ts).toISOString().slice(0, 10);

const tipFor = (ts, count) => {
  const d = new Date(ts);
  const n = count === 0 ? "No" : count;
  return `${n} contribution${count === 1 ? "" : "s"} on ${MONTH_FULL[d.getUTCMonth()]} ${ordinal(d.getUTCDate())}.`;
};

// Parse GitHub's contributions HTML into { "YYYY-MM-DD": { level, count } }
const parseContributions = (html) => {
  // tooltips: <tool-tip for="contribution-day-component-0-0">3 contributions on ...</tool-tip>
  const tips = {};
  const tipRe = /<tool-tip[^>]*\sfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g;
  let m;
  while ((m = tipRe.exec(html)) !== null) tips[m[1]] = m[2].trim();

  const data = {};
  const tdRe = /<td\b[^>]*>/g;
  while ((m = tdRe.exec(html)) !== null) {
    const tag = m[0];
    const date = (tag.match(/data-date="([^"]+)"/) || [])[1];
    if (!date) continue;
    const level = parseInt((tag.match(/data-level="(\d)"/) || [])[1] || "0", 10);
    const id = (tag.match(/\sid="([^"]+)"/) || [])[1];
    const text = (id && tips[id]) || "";
    const count = parseInt((text.match(/^(\d+)/) || [])[1] || "0", 10);
    data[date] = { level, count };
  }
  return data;
};

// One block per month; each block is a list of week columns (7 slots each).
const buildMonths = (data, today) => {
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
          const entry = data[keyOf(ts)] || { level: 0, count: 0 };
          days.push({
            ts,
            level: entry.level,
            tip: tipFor(ts, entry.count),
            isToday: ts === today,
          });
        }
      }
      weeks.push(days);
    }
    months.push({ label: MONTH_NAMES[fd.getUTCMonth()], weeks });
  }
  return months;
};

const hasActivity = (data, ts) => {
  const e = data[keyOf(ts)];
  return !!e && (e.count > 0 || e.level > 0);
};

const currentStreak = (data, today) => {
  let streak = 0;
  let ts = today;
  if (!hasActivity(data, ts)) ts -= DAY; // today not done yet -> count from yesterday
  while (hasActivity(data, ts)) { streak++; ts -= DAY; }
  return streak;
};

// ---------- render ----------
const Message = ({ text }) => <div className="msg">{text}</div>;

export const render = ({ output, error }) => {
  if (error) return <Message text={`Error: ${error}`} />;
  if (!output) return <Message text="Loading GitHub…" />;

  const data = parseContributions(output);
  if (Object.keys(data).length === 0) {
    return <Message text="Couldn't read contributions (check username or network)." />;
  }

  const today = getToday();
  const months = buildMonths(data, today);
  const streak = currentStreak(data, today);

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
                        className={`cell l${day.level}${day.isToday ? " today" : ""}`}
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