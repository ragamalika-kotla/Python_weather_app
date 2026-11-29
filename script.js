const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const unitSelect = document.getElementById("unitSelect");
const statusMsg = document.getElementById("statusMsg");

function getWeatherDetails(code) {
  if (code === 0) return { icon: "☀️", text: "Clear Sky" };
  if (code <= 3) return { icon: "⛅", text: "Partly Cloudy" };
  if (code <= 48) return { icon: "🌫️", text: "Foggy" };
  if (code <= 67) return { icon: "🌧️", text: "Rainy" };
  if (code <= 77) return { icon: "❄️", text: "Snowy" };
  if (code <= 82) return { icon: "🌦️", text: "Rain Showers" };
  return { icon: "⛈️", text: "Thunderstorm" };
}

async function fetchWeather() {
  const city = cityInput.value.trim();
  const unit = unitSelect.value;
  const symbol = unit === "fahrenheit" ? "°F" : "°C";

  if (!city) {
    statusMsg.textContent = "Please enter a city name.";
    return;
  }

  statusMsg.textContent = "Fetching weather...";

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      statusMsg.textContent = `City "${city}" not found.`;
      return;
    }

    const place = geoData.results[0];
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=3&temperature_unit=${unit}`
    );
    const weatherData = await weatherRes.json();

    const current = weatherData.current;
    const details = getWeatherDetails(current.weather_code);

    document.getElementById("cityName").textContent = `${place.name}, ${place.country || ""}`;
    document.getElementById("weatherIcon").textContent = details.icon;
    document.getElementById("currentTemp").textContent = `${Math.round(current.temperature_2m)}${symbol}`;
    document.getElementById("conditionText").textContent = details.text;
    document.getElementById("humidity").textContent = `${current.relative_humidity_2m}%`;
    document.getElementById("windSpeed").textContent = `${current.wind_speed_10m} km/h`;

    const forecastList = document.getElementById("forecastList");
    forecastList.innerHTML = "";
    const { time, temperature_2m_max, temperature_2m_min } = weatherData.daily;

    for (let i = 0; i < time.length; i++) {
      const card = document.createElement("div");
      card.className = "day-card";
      card.innerHTML = `
        <strong>${time[i].slice(5)}</strong>
        <div>H: ${Math.round(temperature_2m_max[i])}${symbol}</div>
        <div>L: ${Math.round(temperature_2m_min[i])}${symbol}</div>
      `;
      forecastList.appendChild(card);
    }

    document.getElementById("forecastSection").classList.remove("hidden");
    statusMsg.textContent = "";
  } catch (error) {
    statusMsg.textContent = "Unable to load weather right now.";
  }
}

searchBtn.addEventListener("click", fetchWeather);
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") fetchWeather();
});
unitSelect.addEventListener("change", () => {
  if (cityInput.value.trim()) fetchWeather();
});

