// Combined LeetCode (green, left half) + GitHub (blue, right half) heatmap
// Übersicht widget. Last 3 months, one block per month. Glass look, auto light/dark.

// ============================ CONFIG ============================
const LEETCODE_USER = "<YOUR_USER_NAME>";
const GITHUB_USER = "<YOUR_USER_NAME>";
const MONTHS_BACK = 2;            // current month + 2 previous = 3 months
const POSITION = { left: 19, top: 415 };
const CELL = 14.6;                  // square size (px)
const GAP = 4;                    // gap between squares (px)
const MONTH_GAP = 16;             // gap between month blocks (px)
const SPLIT_GAP = 1;              // thin seam between green and blue halves (px), 0 = none
// ================================================================

export const refreshFrequency = 1000 * 60 * 10; // every 10 min

const SPLIT = "@@SPLIT@@";

const lcQuery = JSON.stringify({
  query:
    "query u($username:String!){matchedUser(username:$username){userCalendar{submissionCalendar}}}",
  variables: { username: LEETCODE_USER },
});

// One shell command fetches both; output is "<leetcode json>@@SPLIT@@<github html>"
export const command = `curl -s --max-time 20 -X POST https://leetcode.com/graphql \
  -H 'Content-Type: application/json' \
  -H 'Referer: https://leetcode.com' \
  -H 'User-Agent: Mozilla/5.0' \
  -d '${lcQuery}' ; echo '${SPLIT}' ; \
  curl -s --max-time 20 -L \
  -H 'User-Agent: Mozilla/5.0' \
  -H 'Cache-Control: no-cache' \
  "https://github.com/users/${GITHUB_USER}/contributions?from=$(date -v1d -v-${MONTHS_BACK}m +%Y-%m-%d)&to=$(date +%Y-%m-%d)&_=$(date +%s)"`;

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
  --empty: rgba(0, 0, 0, 0.07);
  /* LeetCode greens */
  --g1: #9be9a8;
  --g2: #40c463;
  --g3: #30a14e;
  --g4: #216e39;
  /* GitHub blues */
  --b1: #b6dcff;
  --b2: #54aeff;
  --b3: #0969da;
  --b4: #0550ae;
  --g-accent: #1f9d3a;
  --b-accent: #0969da;
  --today-ring: rgba(60, 60, 67, 0.55);
  --tip-bg: rgba(36, 41, 47, 0.96);
  --tip-text: #ffffff;

  /* ---- Dark theme ---- */
  @media (prefers-color-scheme: dark) {
    --glass-bg: rgba(30, 30, 32, 0.45);
    --glass-border: rgba(255, 255, 255, 0.14);
    --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
    --text: rgba(235, 235, 245, 0.62);
    --empty: rgba(255, 255, 255, 0.09);
    --g1: #0e4429;
    --g2: #006d32;
    --g3: #26a641;
    --g4: #39d353;
    --b1: #0c2d6b;
    --b2: #1158c7;
    --b3: #388bfd;
    --b4: #79c0ff;
    --g-accent: #39d353;
    --b-accent: #58a6ff;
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
    align-items: center;
    font-size: 11px;
    margin-bottom: 10px;
    gap: 16px;
  }
  .legend, .streaks { display: flex; align-items: center; gap: 10px; }

  /* Logo + username, colored to match each heatmap half */
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
  }
  .brand svg { width: 14px; height: 14px; fill: currentColor; }
  .brand.g { color: var(--g-accent); }
  .brand.b { color: var(--b-accent); }

  .streak-g { color: var(--g-accent); font-weight: 600; }
  .streak-b { color: var(--b-accent); font-weight: 600; }

  .months { display: flex; gap: ${MONTH_GAP}px; }
  .weeks { display: flex; gap: ${GAP}px; }
  .week { display: flex; flex-direction: column; gap: ${GAP}px; }

  .cell {
    position: relative;
    display: flex;
    gap: ${SPLIT_GAP}px;
    width: ${CELL}px;
    height: ${CELL}px;
    border-radius: 4px;
  }
  .empty { background: transparent; }
  .half { flex: 1; height: 100%; }
  .left  { border-radius: 4px 0 0 4px; }
  .right { border-radius: 0 4px 4px 0; }

  .g0, .b0 { background: var(--empty); }
  .g1 { background: var(--g1); }
  .g2 { background: var(--g2); }
  .g3 { background: var(--g3); }
  .g4 { background: var(--g4); }
  .b1 { background: var(--b1); }
  .b2 { background: var(--b2); }
  .b3 { background: var(--b3); }
  .b4 { background: var(--b4); }

  .today { outline: 1.5px solid var(--today-ring); outline-offset: -1.5px; }

  /* ---- Hover tooltip ---- */
  .cell[data-tip]:hover { z-index: 100; }
  .cell[data-tip]:hover::after {
    content: attr(data-tip);
    position: absolute;
    bottom: calc(100% + 8px);
    left: 50%;
    transform: translateX(-50%);
    padding: 7px 10px;
    border-radius: 6px;
    background: var(--tip-bg);
    color: var(--tip-text);
    font-size: 12px;
    line-height: 1.45;
    white-space: pre;
    text-align: left;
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

  .label { text-align: center; font-size: 12px; margin-top: 8px; }
  .msg { font-size: 12px; padding: 8px 4px; }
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

const plural = (n, word) => `${n === 0 ? "No" : n} ${word}${n === 1 ? "" : "s"}`;

const getToday = () => {
  const t = new Date();
  return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
};

const keyOf = (ts) => new Date(ts).toISOString().slice(0, 10);

// LeetCode: count -> level 0..4
const lcLevel = (n) => {
  if (n <= 0) return 0;
  if (n === 1) return 1;
  if (n <= 3) return 2;
  if (n <= 6) return 3;
  return 4;
};

// Parse GitHub's contributions HTML into { "YYYY-MM-DD": { level, count } }
const parseGithub = (html) => {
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

// Parse LeetCode response into { "YYYY-MM-DD": count }
const parseLeetcode = (text) => {
  const json = JSON.parse(text);
  const raw = json?.data?.matchedUser?.userCalendar?.submissionCalendar;
  if (!raw) throw new Error("no calendar");
  const cal = typeof raw === "string" ? JSON.parse(raw) : raw;
  const out = {};
  Object.keys(cal).forEach((k) => { out[keyOf(Number(k) * 1000)] = cal[k]; });
  return out;
};

// One block per month; each block is a list of week columns (7 slots each).
const buildMonths = (lc, gh, today) => {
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
          const k = keyOf(ts);
          const lcCount = lc[k] || 0;
          const ghEntry = gh[k] || { level: 0, count: 0 };
          const dt = new Date(ts);
          const tip =
            `${MONTH_FULL[dt.getUTCMonth()]} ${ordinal(dt.getUTCDate())}\n` +
            `${plural(lcCount, "submission")} on LeetCode\n` +
            `${plural(ghEntry.count, "contribution")} on GitHub`;
          days.push({
            ts,
            gLevel: lcLevel(lcCount),
            bLevel: ghEntry.level,
            tip,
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

const streakOf = (isActive, today) => {
  let streak = 0;
  let ts = today;
  if (!isActive(ts)) ts -= DAY; // today not done yet -> count from yesterday
  while (isActive(ts)) { streak++; ts -= DAY; }
  return streak;
};

// ---------- logos ----------
const LeetCodeLogo = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
  </svg>
);

const GitHubLogo = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

// ---------- render ----------
const Message = ({ text }) => <div className="msg">{text}</div>;

export const render = ({ output, error }) => {
  if (error) return <Message text={`Error: ${error}`} />;
  if (!output) return <Message text="Loading heatmaps…" />;

  const [lcText = "", ghText = ""] = output.split(SPLIT);

  let lc = {};
  let lcOk = true;
  try { lc = parseLeetcode(lcText.trim()); } catch (e) { lcOk = false; }

  const gh = parseGithub(ghText);
  const ghOk = Object.keys(gh).length > 0;

  if (!lcOk && !ghOk) return <Message text="Couldn't load LeetCode or GitHub data." />;

  const today = getToday();
  const months = buildMonths(lc, gh, today);
  const lcStreak = streakOf((ts) => (lc[keyOf(ts)] || 0) > 0, today);
  const ghStreak = streakOf((ts) => {
    const e = gh[keyOf(ts)];
    return !!e && (e.count > 0 || e.level > 0);
  }, today);

  return (
    <div style={{ display: "inline-block" }}>
      <div className="header">
        <div className="legend">
          <span className="brand g"><LeetCodeLogo />{LEETCODE_USER}</span>
          <span className="brand b"><GitHubLogo />{GITHUB_USER}</span>
        </div>
        <div className="streaks">
          <span className="streak-g">{lcOk ? `${lcStreak}d` : "–"}</span>
          <span className="streak-b">{ghOk ? `${ghStreak}d` : "–"}</span>
        </div>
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
                        className={`cell${day.isToday ? " today" : ""}`}
                        data-tip={day.tip}
                      >
                        <div className={`half left g${day.gLevel}`} />
                        <div className={`half right b${day.bLevel}`} />
                      </div>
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