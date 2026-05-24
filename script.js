function describe(code) {
  if (code === 0) return ['Clear', '☀️'];
  if (code <= 3)  return ['Cloudy', '⛅'];
  if (code <= 48) return ['Fog', '🌫️'];
  if (code <= 55) return ['Drizzle', '🌦️'];
  if (code <= 65) return ['Rain', '🌧️'];
  if (code <= 75) return ['Snow', '🌨️'];
  if (code <= 82) return ['Showers', '🌦️'];
  return ['Thunderstorm', '⛈️'];
}

const form = document.getElementById('form');
const cityInput = document.getElementById('cityInput');
const suggestions = document.getElementById('suggestions');
const result = document.getElementById('result');
const error = document.getElementById('error');
const icon = document.getElementById('icon');
const temp = document.getElementById('temp');
const desc = document.getElementById('desc');
const city = document.getElementById('city');
const feels = document.getElementById('feels');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');

let cities = [];
let timer;

async function search(q) {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${q}&count=6`);
  return (await r.json()).results || [];
}

async function loadWeather(c) {
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.latitude}&longitude=${c.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,apparent_temperature,weather_code`);
  const w = (await r.json()).current;
  const [conditions, emoji] = describe(w.weather_code);
  icon.textContent = emoji;
  temp.textContent = `${Math.round(w.temperature_2m)}°`;
  desc.textContent = conditions;
  city.textContent = `${c.name}, ${c.country}`;
  feels.textContent = `${Math.round(w.apparent_temperature)}°`;
  humidity.textContent = `${w.relative_humidity_2m}%`;
  wind.textContent = `${Math.round(w.wind_speed_10m)} km/h`;
  result.hidden = false;
  error.hidden = true;
}

cityInput.addEventListener('input', () => {
  clearTimeout(timer);
  if (cityInput.value.length < 2) {
    suggestions.innerHTML = '';
    return;
  }
  timer = setTimeout(async () => {
    cities = await search(cityInput.value);
    suggestions.innerHTML = cities.map((c, i) => `<li data-i="${i}">${c.name}, ${c.country}</li>`).join('');
  }, 200);
});

suggestions.addEventListener('click', e => {
  const c = cities[e.target.dataset.i];
  if (!c) return;
  cityInput.value = c.name;
  suggestions.innerHTML = '';
  loadWeather(c);
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  suggestions.innerHTML = '';
  const [c] = await search(cityInput.value);
  if (c) loadWeather(c);
  else {
    result.hidden = true;
    error.hidden = false;
  }
});