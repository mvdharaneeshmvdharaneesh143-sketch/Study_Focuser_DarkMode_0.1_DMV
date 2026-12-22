# Study Focuser

A dark, calm study timer. The **timer sits on the left**, and every **subject has its own dark wallpaper**
that fades in as the page background when you pick it.

## Subjects (15)
Mathematics, Chemistry, Physics, Biology, Tamil, Hindi, English, History, Geography, Economics,
Civics, Arts, Computer Science, Robotics, Art & Craft.

## Features
Focus 25 / Short break 5 / Long break 15, animated glowing ring, a topic per subject, session dots
(long break every 4th session), sessions-by-subject chart, chime and vibration at the end, screen stays awake
while running, everything saved in the browser. You can upload your own picture as the wallpaper for any subject.

**Fonts:** Quicksand (headings, timer) and Nunito (body), from Google Fonts.

## Project structure
```
index.html
style.css
script.js
vercel.json
wallpapers/   <subject-id>.svg  (15 files)
```
Wallpaper file names match the subject ids in `script.js`:
mathematics, chemistry, physics, biology, tamil, hindi, english, history, geography, economics,
civics, arts, computer-science, robotics, art-craft.

To replace a wallpaper with your own image, put it in `wallpapers/` and change the `wall` path for that subject in `script.js`.

## Run locally
Open `index.html`, or run `npx serve .`

## Deploy (GitHub + Vercel)
1. Push this folder to a GitHub repo (keep `index.html` at the top level).
2. Vercel: **Add New -> Project**, import the repo, Framework Preset **Other**, leave build settings empty, **Deploy**.
