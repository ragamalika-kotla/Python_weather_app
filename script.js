const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const unitSelect = document.getElementById("unitSelect");
const statusMsg = document.getElementById("statusMsg");
const weatherResult = document.getElementById("weatherResult");

async function fetchWeather() {
  const city = cityInput.value.trim();
  if (!city) {
    statusMsg.textContent = "Please enter a city name.";
    return;
  }

  const unit = unitSelect.value;
  const symbol = unit === "fahrenheit" ? "°F" : "°C";
  statusMsg.textContent = `Searching for ${city}...`;
  weatherResult.classList.add("hidden");

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      statusMsg.textContent = `Could not find "${city}".`;
      return;
    }

    const place = geoData.results[0];
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&forecast_days=3&temperature_unit=${unit}`
    );
    const weatherData = await weatherRes.json();

    document.getElementById("cityName").textContent = `${place.name}, ${place.country || ""}`;
    document.getElementById("currentTemp").textContent = `${weatherData.current.temperature_2m} ${symbol}`;
    document.getElementById("humidity").textContent = `Humidity: ${weatherData.current.relative_humidity_2m}%`;
    document.getElementById("windSpeed").textContent = `Wind: ${weatherData.current.wind_speed_10m} km/h`;

    const forecastList = document.getElementById("forecastList");
    forecastList.innerHTML = "";

    const { time, temperature_2m_max, temperature_2m_min } = weatherData.daily;
    for (let i = 0; i < time.length; i++) {
      const card = document.createElement("div");
      card.className = "day-card";
      card.innerHTML = `
        <strong>${time[i]}</strong>
        <div>High: ${temperature_2m_max[i]}${symbol}</div>
        <div>Low: ${temperature_2m_min[i]}${symbol}</div>
      `;
      forecastList.appendChild(card);
    }

    statusMsg.textContent = "";
    weatherResult.classList.remove("hidden");
  } catch (error) {
    statusMsg.textContent = "Error fetching weather data.";
  }
}

searchBtn.addEventListener("click", fetchWeather);
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") fetchWeather();
});
