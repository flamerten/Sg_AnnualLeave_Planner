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
- **icon** is optional. It names an SVG, PNG or WebP file in the `icons` folder. Without one, the day shows "PH".
- Put quotes around a name that contains a comma.

If something in the file is wrong, the page shows the line number and the problem.

The icons were drawn for this project. They are not the ones on mom.gov.sg, whose terms reserve all rights.

## Rules

- A Monday to Friday work week is assumed.
- Singapore 2027 has 3 OIL days, one for each holiday on a Saturday: 6 Feb, 1 May and 25 Dec. Chinese New Year on Sunday 7 Feb is replaced by the public holiday on Monday 8 Feb, so it earns no OIL.
- AL can be a full day, a morning or an afternoon (0.5 each). OIL is taken as full days.
- Weekends, public holidays and OIL between AL days keep them in one batch. A worked half day splits them.
- Going over your AL is allowed and shown as a warning.
- Blocks are your own notes on any range of dates, such as an office shutdown. They never use AL or OIL.
- Shaded days are not working days: weekends and public holidays.

Your plan is saved in your browser's local storage only, separately for each country and year.

## Run locally

Browsers don't let a page opened from disk read `holidays.csv`, so start a small web server in this folder:

```
python -m http.server 8000
```

Then open <http://localhost:8000>. You can also open `index.html` directly and choose `holidays.csv` when asked.

## Deploy

1. On GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Push to `main` or `master`. The workflow in `.github/workflows/deploy.yml` publishes the page.
