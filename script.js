// Setup: API key and base structure

const apiKey = "76d5ba53afdfa318d34d41a0679dea43";
let isCelsius = true;

// DOM Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherResult = document.getElementById("weatherResult");
const forecastDiv = document.getElementById("forecast");
const toggleUnitBtn = document.getElementById("toggleUnit");
const recentCities = document.getElementById("recentCities");
const appBody = document.getElementById("appBody");

// Event Listeners
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  console.log("City input:", city); // Debugging
  getWeather(city);
});
toggleUnitBtn.addEventListener("click", toggleTemperatureUnit);
recentCities.addEventListener("change", () => {
  getWeather(recentCities.value);
});

// Get current location weather
navigator.geolocation.getCurrentPosition(
  (pos) => {
    const { latitude, longitude } = pos.coords;
    getWeatherByCoords(latitude, longitude);
  },
  () => console.log("Location access denied")
);

// Function to fetch weather by city name
async function getWeather(city) {
  if (!city) {
    weatherResult.innerHTML = `<p class="text-red-500">⚠ Please enter a city!</p>`;
    return;
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    console.log("Fetching:", url);
    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok) throw new Error(data.message || "City not found");

    displayWeather(data);
    saveRecentCity(data.name);
    getForecast(data.coord.lat, data.coord.lon);
  } catch (err) {
    console.error("Error:", err.message);
    weatherResult.innerHTML = `<p class="text-red-500">❌ ${err.message}</p>`;
  }
}

// Function to fetch weather by current geolocation
async function getWeatherByCoords(lat, lon) {
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const res = await fetch(url);
    const data = await res.json();
    displayWeather(data);
    getForecast(lat, lon);
  } catch (err) {
    console.error(err);
  }
}

// Function to display current weather on UI
function displayWeather(data) {
  const temp = isCelsius ? `${data.main.temp}°C` : `${(data.main.temp * 9/5 + 32).toFixed(1)}°F`;

  // Extreme temperature alert
  if (data.main.temp > 40) {
    alert("🔥 Extreme heat alert!");
  }

  // Background change if rainy
  if (data.weather[0].main.toLowerCase().includes("rain")) {
    appBody.className = "bg-gray-400 min-h-screen flex flex-col items-center p-4";
  } else {
    appBody.className = "bg-blue-100 min-h-screen flex flex-col items-center p-4";
  }

  weatherResult.innerHTML = `
    <div class="bg-blue-50 rounded-xl p-4 shadow-md">
      <h2 class="text-2xl font-bold">${data.name}, ${data.sys.country}</h2>
      <p class="text-xl">🌡 Temperature: <span class="font-semibold">${temp}</span></p>
      <p>💧 Humidity: ${data.main.humidity}%</p>
      <p>🌬 Wind: ${data.wind.speed} m/s</p>
      <p>☁ Condition: ${data.weather[0].description}</p>
    </div>
  `;
}

// Function to fetch and display 5-day forecast
async function getForecast(lat, lon) {
  try {
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const res = await fetch(url);
    const data = await res.json();

    forecastDiv.innerHTML = "";
    const daily = data.list.filter(f => f.dt_txt.includes("12:00:00"));

    daily.forEach(f => {
      const date = new Date(f.dt_txt).toLocaleDateString();
      forecastDiv.innerHTML += `
        <div class="bg-white rounded-xl p-3 shadow text-center">
          <p class="font-semibold">${date}</p>
          <p>🌡 ${f.main.temp}°C</p>
          <p>💧 ${f.main.humidity}%</p>
          <p>🌬 ${f.wind.speed} m/s</p>
          <p class="capitalize">${f.weather[0].description}</p>
        </div>
      `;
    });
  } catch (err) {
    console.error("Forecast error:", err.message);
  }
}

// Save and render recent searches using localStorage
function saveRecentCity(city) {
  let cities = JSON.parse(localStorage.getItem("recentCities")) || [];
  if (!cities.includes(city)) {
    cities.push(city);
    localStorage.setItem("recentCities", JSON.stringify(cities));
  }
  renderRecentCities();
}

// Render dropdown
function renderRecentCities() {
  let cities = JSON.parse(localStorage.getItem("recentCities")) || [];
  if (cities.length > 0) {
    recentCities.classList.remove("hidden");
    recentCities.innerHTML = cities.map(c => `<option value="${c}">${c}</option>`).join("");
  }
}

// Function to toggle between Celsius and Fahrenheit
function toggleTemperatureUnit() {
  isCelsius = !isCelsius;
  toggleUnitBtn.textContent = isCelsius ? "Switch to °F" : "Switch to °C";
  if (weatherResult.innerHTML) {
    getWeather(cityInput.value || recentCities.value);
  }
}
