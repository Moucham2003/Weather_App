# Weather Now

A responsive weather dashboard in HTML, CSS and JavaScript. Open `index.html` in a modern browser with the other three source files beside it. No build step or API key is needed.

- Starts with Guwahati, India. Search by city name or use the location arrow to request device coordinates. Geolocation requires browser permission and a secure context such as HTTPS or localhost.
- Shows current conditions, 24 hourly slots starting with Now, and a seven-day outlook. Times are local to the selected city. Each coloured bar spans the daily low to high on the same weekly temperature scale.
- Switch between °C and °F. Wind stays in km/h and precipitation in mm.
- The canvas landscape responds to daylight and weather. Rain and snow respect reduced motion preferences.
- A failed first request displays a labelled example. Later failures preserve the last successful forecast.

## Run locally

From the project directory run `python -m http.server 8000` and visit http://localhost:8000.

## Data and privacy

[Open-Meteo](https://open-meteo.com/) receives the city search or coordinates and supplies weather data. City searches select the first geocoding result. The app requests device location only when the location button is pressed. No location history is stored by the app. Check the provider's terms before commercial use.
