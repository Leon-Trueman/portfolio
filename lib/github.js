// SERVER ONLY. Import only from server components (app/page.jsx) or route handlers.
// Reads process.env.GITHUB_TOKEN (never NEXT_PUBLIC_, never logged, never sent to the client).
// Returns a plain serializable object, or null when the token is missing or the API fails.

const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount weekday } }
      }
    }
  }
}`;

function summarize(calendar) {
  const weeks = calendar.weeks.map((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, weekday: d.weekday })),
  );
  const days = weeks.flat().sort((a, b) => (a.date < b.date ? -1 : 1));

  let longestStreak = 0;
  let run = 0;
  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
  let maxDay = { date: null, count: 0 };
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longestStreak = Math.max(longestStreak, run);
    weekdayTotals[d.weekday] += d.count;
    if (d.count > maxDay.count) maxDay = { date: d.date, count: d.count };
  }

  // Current streak: counted back from the last day; a still-empty "today" does not break it.
  let currentStreak = 0;
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i -= 1;
  for (; i >= 0 && days[i].count > 0; i -= 1) currentStreak += 1;

  const mostActiveWeekday = weekdayTotals.indexOf(Math.max(...weekdayTotals));

  return {
    total: calendar.totalContributions,
    longestStreak,
    currentStreak,
    mostActiveWeekday,
    weekdayTotals,
    maxDay,
    weeks,
  };
}

export async function getGitHubContributions(login) {
  const token = process.env.GITHUB_TOKEN;
  if (!token || !login) return null;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: QUERY, variables: { login } }),
      next: { revalidate: 21600 }, // 6 hours
    });
    if (!res.ok) return null;
    const json = await res.json();
    const calendar = json?.data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar || json.errors) return null;
    return summarize(calendar);
  } catch {
    return null;
  }
}
