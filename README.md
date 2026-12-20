# Study Focuser

A dark, calm study timer. The **timer sits on the left**, and every **subject has its own wallpaper**
that fades in as a dark, illustrated page background when you pick it.

**Subjects:** Maths, Science, English, History, Programming, Geography, Art.

**Features:** Focus 25 / Short break 5 / Long break 15, animated ring, topic per subject,
session dots (long break every 4th session), sessions-by-subject chart, chime and vibration at the end,
screen stays awake while running, and everything is saved in the browser.
You can upload your own picture as the wallpaper for any subject.

**Fonts:** Quicksand (headings, timer) and Nunito (body), from Google Fonts.

## Project structure
```
index.html
style.css
script.js
vercel.json
wallpapers/   maths.svg science.svg english.svg history.svg coding.svg geography.svg art.svg
```
To add a subject: add an entry to `SUBJECTS` in `script.js` and drop `wallpapers/<id>.svg` (or .jpg, then change the path) in the folder.

## Run locally
Open `index.html`, or run `npx serve .`

## Deploy (GitHub + Vercel)
1. Push this folder to a GitHub repo (keep `index.html` at the top level).
2. In Vercel: **Add New → Project**, import the repo, Framework Preset **Other**, leave build settings empty, **Deploy**.
