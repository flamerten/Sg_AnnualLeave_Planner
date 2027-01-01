# Annual Leave Planner

A single-page planner for annual leave (AL) and off-in-lieu (OIL). It is set up for Singapore in 2027, and `holidays.csv` can be edited for another country or year.

## Holiday file

`holidays.csv` holds all the holiday data, including where it came from and when:

```csv
# Country: Singapore
# Source: https://www.mom.gov.sg/employment-practices/public-holidays
# Source last updated: 2026-06-19
# Retrieved: 2027-01-01
date,name,oil,icon
2027-01-01,New Year's Day,no,new-year.svg
2027-02-06,Chinese New Year,yes,mandarin-oranges.svg
```

- **Country** is required. It appears in the page title with the year, which is taken from the dates.
- **Source**, **Source last updated** and **Retrieved** appear at the bottom of the page. Update them whenever you change the dates.
- **date** must look like `2027-01-31`, and all dates must be in one year. Excel may change the date format when it saves, so a text editor is safer.
- **oil** is `yes` if the holiday earns a day off in lieu, otherwise `no`.
- **icon** is optional. It names an SVG, PNG or WebP file in the `icons` folder. It appears beside the holiday's name under the month.
- Put quotes around a name that contains a comma.

If something in the file is wrong, the page shows the line number and the problem.

The icons were drawn for this project. They are not the ones on mom.gov.sg, whose terms reserve all rights.

## Rules

- A Monday to Friday work week is assumed.
- Singapore 2027 has 3 OIL days, one for each holiday on a Saturday: 6 Feb, 1 May and 25 Dec. Chinese New Year on Sunday 7 Feb is replaced by the public holiday on Monday 8 Feb, so it earns no OIL.
- AL can be a full day, a morning or an afternoon (0.5 each). OIL is taken as full days.
- Weekends, public holidays and OIL between AL days keep them together as one entry under "AL to apply". A worked half day splits them.
- Going over your AL is allowed and shown as a warning.
- Blocks are your own notes on any range of dates, such as an office shutdown. They never use AL or OIL.
- Shaded days are not working days: weekends in sand (dark green in the dark theme) and public holidays in orange.

Your plan is saved in your browser's local storage only, separately for each country and year. So is your choice of System, Light or Dark theme, which applies to all of them.

## Run locally

Browsers don't let a page opened from disk read `holidays.csv`, so start a small web server in this folder:

```
python -m http.server 8000
```

Then open <http://localhost:8000>. You can also open `index.html` directly and choose `holidays.csv` when asked.

## Where to change things

There is no build step: edit a file and reload the page.

| To change | Edit |
| --- | --- |
| Holidays, country or year | `holidays.csv` |
| Wording and layout of the page | `index.html` |
| Colours (light and dark side by side), fonts and shared styles | `css/base.css` |
| The mountains in the header | The `mountains` drawing in `index.html`, coloured in `css/base.css` |
| The icon on the browser tab | `icons/favicon.svg` |
| Top bar styles | `css/controls.css` |
| Calendar styles | `css/calendar.css` |
| Side panel and block dialog styles | `css/summary.css` |
| How the holiday file is read | `js/holidays.js` |
| AL and OIL counting, how breaks are found, saving | `js/plan.js` |
| How months and days are drawn | `js/calendar.js` |
| The preview when pointing at a day | `js/preview.js` |
| Balances, and the AL and OIL lists | `js/summary.js` |
| Blocks | `js/blocks.js` |
| Clicking, dragging and the keyboard | `js/input.js` |
| The System, Light and Dark switch | `js/theme.js` |
| Startup, and what gets redrawn after a change | `js/main.js` |

`js/dom.js` and `js/dates.js` hold small helpers used by the rest. A new script needs its own `<script>` line in `index.html`, above `main.js`. Only `js/theme.js` loads earlier, in the page head, so the saved theme applies before anything is drawn.

The scripts are plain files rather than ES modules, because browsers block modules on a page opened straight from disk.

## Deploy

1. On GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Push to `main` or `master`. The workflow in `.github/workflows/deploy.yml` publishes the page.

## License

The code and icons are under the [MIT License](LICENSE). The fonts, Gabarito and Figtree, are under the SIL Open Font License; each has its own license file in `fonts`.
