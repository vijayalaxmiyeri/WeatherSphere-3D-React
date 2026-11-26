import React, { useEffect, useState } from "react";
import "./App.css";

const weatherInfo = (code) => {
  if (code === 0) return ["Clear sky", "☀️"];
  if (code <= 2) return ["Partly cloudy", "🌤️"];
  if (code === 3) return ["Cloudy", "☁️"];
  if (code <= 48) return ["Foggy", "🌫️"];
  if (code <= 57) return ["Drizzle", "🌦️"];
  if (code <= 67) return ["Rain", "🌧️"];
  if (code <= 77) return ["Snow", "❄️"];
  if (code <= 82) return ["Rain showers", "🌦️"];
  if (code <= 86) return ["Snow showers", "🌨️"];
  return ["Thunderstorm", "⛈️"];
};

function App() {
  const [city, setCity] = useState("Bengaluru");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState("C");

  async function getWeather(searchCity = city) {
    if (!searchCity.trim()) {
      setError("Please enter a city name.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchCity)}&count=1&language=en&format=json`
      );
      if (!geoResponse.ok) throw new Error("Could not find that city.");
      const geo = await geoResponse.json();
      if (!geo.results?.length) throw new Error("City not found. Please try another name.");

      const place = geo.results[0];
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
      );
      if (!weatherResponse.ok) throw new Error("Weather service is unavailable. Try again.");
      const data = await weatherResponse.json();

      setWeather({
        ...data.current,
        name: place.name,
        country: place.country,
        admin: place.admin1 || ""
      });
      setForecast(data.daily.time.map((date, index) => ({
        date,
        code: data.daily.weather_code[index],
        max: data.daily.temperature_2m_max[index],
        min: data.daily.temperature_2m_min[index]
      })));
      setCity(place.name);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getWeather("Bengaluru");
  }, []);

  const convert = (value) => unit === "C" ? Math.round(value) : Math.round(value * 9 / 5 + 32);
  const condition = weather ? weatherInfo(weather.weather_code) : ["Loading", "🌤️"];
  const isDay = weather?.is_day === 1;
  const dayName = (date) => new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" });

  return (
    <div className={`app ${isDay ? "day" : "night"}`}>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <nav className="navbar">
        <a className="brand" href="#" aria-label="WeatherSphere home"><span className="brand-icon">✦</span> Weather<span>Sphere</span></a>
        <div className="nav-note"><span className="live-dot" /> LIVE WEATHER EXPERIENCE</div>
      </nav>

      <main className="container">
        <header className="hero">
          <p className="eyebrow">YOUR WORLD, IN REAL TIME</p>
          <h1>Feel the <span>forecast.</span></h1>
          <p className="subtitle">A little closer to the sky. Weather updates for wherever you are.</p>
          <form className="search" onSubmit={(event) => { event.preventDefault(); getWeather(); }}>
            <span className="search-icon">⌕</span>
            <input value={city} onChange={(event) => setCity(event.target.value)} placeholder="Search for a city..." aria-label="City name" />
            <button type="submit" disabled={loading}>{loading ? "Loading…" : "Search"} <span>↗</span></button>
          </form>
          {error && <p className="error" role="alert">{error}</p>}
        </header>

        {loading && !weather ? <div className="loading">Gathering weather data<span>•••</span></div> : null}

        {weather && (
          <>
            <section className="main-card">
              <div className="card-top">
                <div>
                  <p className="muted-label">CURRENT WEATHER</p>
                  <h2>⌖ {weather.name}</h2>
                  <p className="place-sub">{[weather.admin, weather.country].filter(Boolean).join(", ")}</p>
                </div>
                <div className="unit-toggle" aria-label="Temperature unit">
                  <button className={unit === "C" ? "selected" : ""} onClick={() => setUnit("C")}>°C</button>
                  <button className={unit === "F" ? "selected" : ""} onClick={() => setUnit("F")}>°F</button>
                </div>
              </div>

              <div className="weather-main">
                <div className="orb-scene" aria-label={condition[0]}>
                  <div className="orb-halo" />
                  <div className={`weather-orb ${isDay ? "sun" : "moon"}`}>{isDay ? "☀" : "☾"}</div>
                  <div className="orbit orbit-a" />
                  <div className="orbit orbit-b" />
                  <div className="tiny-star star-a">✦</div>
                  <div className="tiny-star star-b">✧</div>
                </div>
                <div className="temperature-block">
                  <div className="temperature">{convert(weather.temperature_2m)}<span>°</span></div>
                  <h3>{condition[0]}</h3>
                  <p>Feels like {convert(weather.apparent_temperature)}°{unit}</p>
                </div>
                <div className="weather-message">
                  <span className="message-icon">{condition[1]}</span>
                  <p>Take a moment to enjoy the day.</p>
                </div>
              </div>

              <div className="metrics">
                <div className="metric"><span className="metric-icon">💧</span><div><p>Humidity</p><strong>{weather.relative_humidity_2m}%</strong></div></div>
                <div className="metric"><span className="metric-icon">💨</span><div><p>Wind speed</p><strong>{weather.wind_speed_10m} <small>km/h</small></strong></div></div>
                <div className="metric"><span className="metric-icon">🌧️</span><div><p>Precipitation</p><strong>{weather.precipitation} <small>mm</small></strong></div></div>
              </div>
            </section>

            <section className="forecast-section">
              <div className="section-heading"><div><p className="muted-label">PLAN AHEAD</p><h2>5-day forecast</h2></div><span className="forecast-tag">NEXT 5 DAYS</span></div>
              <div className="forecast-grid">
                {forecast.map((day, index) => {
                  const [label, icon] = weatherInfo(day.code);
                  return <article className="forecast-card" key={day.date}>
                    <p className="forecast-day">{index === 0 ? "Today" : dayName(day.date)}</p>
                    <span className="forecast-emoji">{icon}</span>
                    <p className="forecast-condition">{label}</p>
                    <strong>{convert(day.max)}° <span>{convert(day.min)}°</span></strong>
                  </article>;
                })}
              </div>
            </section>
          </>
        )}
      </main>
      <footer><span>WeatherSphere</span><span>Made with React · Weather data by Open-Meteo</span></footer>
    </div>
  );
}

export default App;
