import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const API_KEY = '3433de5008c874f565be08b89a0ed84e';
const DEFAULT_CITY = 'Hyderabad';

const weatherThemes = {
  Clear: 'sunny',
  Clouds: 'cloudy',
  Rain: 'rainy',
  Drizzle: 'rainy',
  Thunderstorm: 'stormy',
  Snow: 'snowy',
  Mist: 'misty',
  Smoke: 'misty',
  Haze: 'misty',
  Dust: 'misty',
  Fog: 'misty',
  Sand: 'misty',
  Ash: 'misty',
  Squall: 'stormy',
  Tornado: 'stormy',
};

function formatTime(timestamp, timezoneOffset) {
  const localTime = new Date((timestamp + timezoneOffset) * 1000);
  return localTime.toUTCString().slice(17, 22);
}

function formatDate(timezoneOffset) {
  const localTime = new Date(Date.now() + timezoneOffset * 1000);
  return localTime.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function getWeatherTheme(weather) {
  const main = weather?.weather?.[0]?.main;
  return weatherThemes[main] || 'default';
}

export default function Weather() {
  const [city, setCity] = useState(DEFAULT_CITY);
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const apiUrl = useMemo(
    () =>
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        query,
      )}&appid=${API_KEY}&units=metric`,
    [query],
  );

  const fetchWeather = async (selectedCity) => {
    const trimmedCity = selectedCity.trim();

    if (!trimmedCity) {
      setError('Please enter a city name.');
      setWeather(null);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          trimmedCity,
        )}&appid=${API_KEY}&units=metric`,
      );

      setWeather(response.data);
      setQuery(trimmedCity);
    } catch {
      setWeather(null);
      setError('Unable to fetch weather data for that city. Try another search.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    axios
      .get(apiUrl)
      .then((response) => {
        setWeather(response.data);
        setError('');
      })
      .catch(() => {
        setWeather(null);
        setError('Unable to load the default forecast right now.');
      });
  }, [apiUrl]);

  const handleSubmit = (event) => {
    event.preventDefault();
    fetchWeather(city);
  };

  const themeClass = getWeatherTheme(weather);
  const weatherDetails = weather?.main;
  const weatherMeta = weather?.weather?.[0];
  const windSpeed = weather?.wind?.speed;
  const visibility = weather?.visibility ? `${(weather.visibility / 1000).toFixed(1)} km` : '--';
  const sunrise = weather?.sys ? formatTime(weather.sys.sunrise, weather.timezone) : '--';
  const sunset = weather?.sys ? formatTime(weather.sys.sunset, weather.timezone) : '--';

  return (
    <main className={`weather-page theme-${themeClass}`}>
      <section className="weather-shell">
        <div className="weather-header">
          <div>
            <p className="weather-eyebrow">Live weather</p>
            <h1>Modern Weather Dashboard</h1>
            <p className="weather-subtitle">
              Search any city and view current conditions with a cleaner, more current UI.
            </p>
          </div>
          <div className="weather-badge">Updated UI</div>
        </div>

        <form className="weather-search" onSubmit={handleSubmit}>
          <input
            type="text"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="Search for a city"
            aria-label="City name"
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Loading...' : 'Search'}
          </button>
        </form>

        {error && <p className="weather-error">{error}</p>}

        {weather && weatherDetails && weatherMeta && (
          <section className="weather-panel">
            <div className="weather-overview">
              <div>
                <p className="weather-date">{formatDate(weather.timezone)}</p>
                <h2>
                  {weather.name}, {weather.sys?.country}
                </h2>
                <p className="weather-description">{weatherMeta.description}</p>
              </div>

              <div className="weather-temp-block">
                <div className="weather-icon-wrap">
                  <img
                    src={`https://openweathermap.org/img/wn/${weatherMeta.icon}@2x.png`}
                    alt={weatherMeta.description}
                  />
                </div>
                <div>
                  <p className="weather-temp">{Math.round(weatherDetails.temp)}°C</p>
                  <p className="weather-feels-like">
                    Feels like {Math.round(weatherDetails.feels_like)}°C
                  </p>
                </div>
              </div>
            </div>

            <div className="weather-stats">
              <article className="weather-card">
                <span>Humidity</span>
                <strong>{weatherDetails.humidity}%</strong>
              </article>
              <article className="weather-card">
                <span>Wind</span>
                <strong>{windSpeed} m/s</strong>
              </article>
              <article className="weather-card">
                <span>Visibility</span>
                <strong>{visibility}</strong>
              </article>
              <article className="weather-card">
                <span>Pressure</span>
                <strong>{weatherDetails.pressure} hPa</strong>
              </article>
              <article className="weather-card">
                <span>Sunrise</span>
                <strong>{sunrise}</strong>
              </article>
              <article className="weather-card">
                <span>Sunset</span>
                <strong>{sunset}</strong>
              </article>
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
