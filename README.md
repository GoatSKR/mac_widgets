# LeetCode + GitHub Heatmap Widget for macOS

<img width="600" height="476" alt="image" src="https://github.com/user-attachments/assets/bb0eba01-e4ba-4e97-8fa6-d359d49614b3" />


A desktop widget for [Übersicht](https://tracesof.net/uebersicht/) that shows your **LeetCode** and **GitHub** activity side by side on your Mac desktop.

- Each day is one square, split in two: **green (left) = LeetCode**, **blue (right) = GitHub**
- Shows the current month plus the previous two (3 months by default)
- Current streak for both platforms
- Hover any day to see the exact submissions and contributions
- Frosted-glass look that switches automatically between light and dark mode
- Refreshes itself every 10 minutes

## Requirements

- macOS (the widget uses the macOS `date` command, so it will not work on Linux or Windows)
- [Übersicht](https://tracesof.net/uebersicht/)
- Internet connection
- A public GitHub profile and a public LeetCode profile

No API keys or tokens are needed.

## Setup

### 1. Install Übersicht

With Homebrew:

```bash
brew install --cask ubersicht
```

Or download it from <https://tracesof.net/uebersicht/>, unzip it, and move it to your Applications folder.

Open Übersicht once. A small icon appears in the menu bar. If macOS blocks it on first launch, right-click the app and choose **Open**.

### 2. Add the widget

Open the widgets folder. Click the Übersicht menu bar icon and choose **Open Widgets Folder**, or open it from Terminal:

```bash
open ~/Library/Application\ Support/Übersicht/widgets
```

Copy `leetcode-github-heatmap.jsx` into that folder.

The widget appears on your desktop within a few seconds. If it does not, click the menu bar icon and choose **Refresh All Widgets**.

### 3. Set your usernames

Open `leetcode-github-heatmap.jsx` in any text editor and change the config block at the top:

```js
const LEETCODE_USER = "<YOUR_USER_NAME>";
const GITHUB_USER = "<YOUR_USER_NAME>";
```

Save the file. Übersicht reloads the widget automatically.

## Configuration

All settings are at the top of the file:

| Setting | What it does | Default |
| --- | --- | --- |
| `LEETCODE_USER` | Your LeetCode username | `sitesh99kr` |
| `GITHUB_USER` | Your GitHub username | `GoatSKR` |
| `MONTHS_BACK` | How many previous months to show besides the current one (`2` = 3 months total) | `2` |
| `POSITION` | Where the widget sits on screen (`left` and `top`, in px) | `{ left: 19, top: 415 }` |
| `CELL` | Size of each square (px) | `14.6` |
| `GAP` | Space between squares (px) | `4` |
| `MONTH_GAP` | Space between month blocks (px) | `16` |
| `SPLIT_GAP` | Thin seam between the green and blue halves (px), `0` for none | `1` |
| `refreshFrequency` | How often data reloads (milliseconds) | `600000` (10 min) |

To change colors, edit the `--g1` to `--g4` (LeetCode greens) and `--b1` to `--b4` (GitHub blues) variables in the `className` block. There is one set for light mode and one for dark mode.

## How to use

- **Read the colors:** a darker shade means more activity that day. Grey means none.
- **Hover a day** to see a tooltip such as `3 submissions on LeetCode` and `5 contributions on GitHub`.
- **Today** is outlined with a thin ring.
- **Header:** the LeetCode and GitHub logos with your usernames on the left, and your current streaks on the right (green for LeetCode, blue for GitHub). A streak counts consecutive days with activity. If you have not done anything yet today, it counts from yesterday so your streak does not look broken.
- **Move the widget:** change `POSITION` in the file. Übersicht widgets sit on the desktop layer and are not draggable.
- **Force a refresh:** click the Übersicht menu bar icon and choose **Refresh All Widgets**.

## Troubleshooting

**"Loading heatmaps…" stays on screen**
The data is still being fetched. Wait a few seconds, then refresh all widgets.

**"Couldn't load LeetCode or GitHub data."**
Neither request worked. Check your internet connection and that both usernames are spelled correctly. Both profiles must be public.

**One platform shows `–` for the streak**
That platform failed to load while the other worked. Check the username, then refresh.

**Widget does not appear**
Make sure the file ends in `.jsx` and is directly inside the widgets folder. Open the menu bar icon, choose **Show Debug Console**, and look for errors.

**GitHub data looks empty**
GitHub may hide activity if your contribution graph is private. In your GitHub profile settings, enable showing private contributions if you want them counted.

## Notes

- LeetCode data comes from LeetCode's public GraphQL endpoint, and GitHub data from the public contributions page of your profile. If either site changes its format, the widget may need an update.
- The widget only reads data. It does not store or send anything anywhere else.
