# Updating your profile

Everything about you on the home page comes from one file: `profile.json`.
Don't edit `index.html` by hand. Change `profile.json` and the page follows.

## Three steps

1. Edit `profile.json` (on GitHub's web editor or locally).
2. Commit and push to `master`.
3. Wait about a minute. A GitHub Action rebuilds `index.html` and the site updates.

If you work locally and have Node installed, run `node scripts/build.mjs` before you commit.
Then your commit already includes the new page and doesn't need the Action.
`node scripts/build.mjs --check` tells you if the page is out of date.

## Keep LinkedIn the same

When you change `headline`, `summary`, `about` or `experience`, paste the same text into LinkedIn:

| profile.json          | LinkedIn                          |
|-----------------------|-----------------------------------|
| `headline` + `summary`| Headline                          |
| `about` (paragraphs)  | About                             |
| `experience[]`        | Experience (title, company, dates, description) |
| `education[]`         | Education                         |
| `skills[]`            | Skills                            |
| `location`            | Location                          |

## Fields

- `name`: your name as shown on the page.
- `headline`: the bold first line on the landing page, e.g. "Data engineer at USC Viterbi."
- `tagline`: the large line at the top of the About panel.
- `summary`: the sentence after the headline on the landing page.
- `location`: city, state. Not shown on the page yet; use it for LinkedIn.
- `about`: list of paragraphs. Wrap words in `**double stars**` to make them bold.
- `links`: `github`, `linkedin`, `medium`, `email`. Leave a link empty (`""`) to hide it. Setting `email` adds an Email link.
- `experience`: list of jobs, newest first. Each has `title`, `org`, `location`, `start`, `end` (use `"present"`), and `bullets` (each bullet is one paragraph).
- `education`: list of `degree`, `school`, `start`, `end`.
- `projects`: cards. Each has `name`, `url`, `line` (the description), `tag` (small label, e.g. "New"), `kind` (small grey text), `cta` (link text, e.g. "View project →").
- `oss`: pull requests to other projects. Each has `repo` (owner/name), `label` (short name shown), `pr` (full PR link), `line` (what it does), `status` (`open` or `merged`; the page shows a live badge either way).
- `writing`: posts. Each has `title`, `url`, `where` ("Blog" or "Medium"). Blog posts themselves still live in `blog/`.
- `skills`: list of skills. Not shown on the page yet; use it for LinkedIn.
- `site`: page title and description for search engines, the footer line, and the short lines at the top of Open source and Contact.

If the JSON has a typo (a missing comma or quote), the Action fails and the old page stays up.
Check the Actions tab on GitHub to see the error.
