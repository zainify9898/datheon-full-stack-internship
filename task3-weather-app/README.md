# Datheon Task 3 — Live Weather App (Week 3)

Live Weather App built with HTML, CSS (Tailwind via CDN) and vanilla JavaScript.
It uses the **OpenWeatherMap API** for current weather and a 5-day forecast.
Same void-black dark theme as Tasks 1 and 2 (true black `#000000` background,
`#111111` panels, electric blue `#0099FF` as the only saturated accent).

Built by Muhammad Zain Ul Islam — BS Artificial Intelligence, Riphah
International University, Sahiwal. Datheon Full Stack Web Development
Internship (ref DT-2026-R8U1N), free practice. Not pushed to GitHub and not
submitted to Datheon.

## Files

- `index.html` — the whole app in one file (mobile-first, no build step).
- `README.md` — this file.

## Features (and where they live in the code)

| Feature | How it works | Code |
|---|---|---|
| City search | Type a city, press Enter / Search; calls `/weather` + `/forecast` with `q=<city>` | `searchForm` submit handler → `loadCity()` → `loadWeather({ q })` |
| Geolocation | "My location" button uses `navigator.geolocation`; fetches by `lat`/`lon` | `geoBtn` click handler → `loadByCoords()`; permission denied / timeout errors handled |
| Current weather | Temperature, feels-like, humidity, wind (km/h), pressure, condition icon + description, city/country, date and "last updated" | `renderCurrent()`; icon from `openweathermap.org/img/wn/<icon>@2x.png` |
| 5-day forecast | Groups the 3-hourly `/forecast` entries by date, picks the entry closest to midday per day, shows that day's high/low | `renderForecast()` |
| Favourite cities | Add with the star button, remove with × on a chip, tap a chip to load; saved in localStorage | `datheon-weather-favourites-v1`; defaults: Sahiwal, Lahore, Islamabad |
| °C / °F toggle | Header toggle; the API is always fetched in metric and converted in the browser, so switching units needs no new API call; choice is remembered | `setUnit()`, `datheon-weather-unit` |
| Dark / light theme | Header toggle, dark is the default, choice is remembered | `datheon-weather-theme` |
| API key entry | In-app key form (top card) saves the key to localStorage; "Change / remove key" link when a key is saved | `keyForm` handler, `datheon-weather-api-key` |
| Error messages | Unknown city (404), invalid / not-yet-activated key (401), rate limit (429), network failure, geolocation denied / timeout / unsupported | `handleApiError()` + geolocation error callback |
| No-key state | The full layout still renders; the key card is shown and weather areas show a helpful "add your key" message — never a blank page | `syncKeyUI()`, `hasApiKey()` check in `loadWeather()` |

## How to open it

Just open `index.html` in a browser, or serve the folder:

```bash
cd ~/workspace/datheon/task3-weather-app
python3 -m http.server 8000
# then open http://localhost:8000/
```

No build step, no install. Tailwind comes from its CDN, so the page needs
internet for styling (and for the OpenWeatherMap calls).

## How to get and enter the OpenWeatherMap API key

The app ships with **no real key** — the placeholder in the script is:

```js
const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY";
```

1. Go to <https://openweathermap.org/api> and create a free account.
2. On your account page, copy the default API key (the free plan is enough
   for this app).
3. Paste it into the "Add your OpenWeatherMap API key" box at the top of the
   app and press **Save key**. It is stored only in this browser's
   localStorage. (Or edit the `API_KEY` constant in `index.html` directly —
   but do not commit a real key to a public repo.)
4. The app then loads the weather for Sahiwal automatically.

Note: a brand-new free key can take up to a couple of hours to activate.
If the app says the key is invalid right after signing up, wait a while and
try again.

## localStorage keys used

- `datheon-weather-api-key` — the saved OpenWeatherMap key
- `datheon-weather-favourites-v1` — favourite cities (JSON array)
- `datheon-weather-unit` — `C` or `F`
- `datheon-weather-theme` — `dark` or `light`

## What is still unverified

- **Live API call with a real key** — no real OpenWeatherMap key was put in
  the app, so a real `/weather` + `/forecast` round-trip has not been run.
  Add a key and search a city to verify it end to end.
- **Geolocation in a live browser** — `navigator.geolocation` needs browser
  permission; it has only been checked in code, not clicked through in a
  browser.
- **Rendering / layout** — the page was served locally and returned HTTP 200,
  but the visual layout and the key-entry flow have not been checked in a
  live browser yet.
