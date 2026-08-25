const $ = (id) => document.getElementById(id);
let lastPosition = null;
let refreshTimer = null;
const weatherLabels = { 0: '맑음', 1: '대체로 맑음', 2: '부분적으로 흐림', 3: '흐림', 45: '안개', 48: '상고대 안개', 51: '이슬비', 53: '이슬비', 55: '강한 이슬비', 61: '비', 63: '비', 65: '강한 비', 71: '눈', 73: '눈', 75: '강한 눈', 80: '소나기', 81: '소나기', 82: '강한 소나기', 95: '뇌우' };

function setStatus(message) { $('status').textContent = message; }
function alertsFor(hour) {
  const alerts = [];
  if ((hour.precipitation_probability ?? 0) >= 60) alerts.push(`1시간 내 강수 확률 ${hour.precipitation_probability}%입니다. 우산을 챙기세요.`);
  if ((hour.apparent_temperature ?? 99) <= 0) alerts.push(`체감온도가 ${Math.round(hour.apparent_temperature)}°C입니다. 결빙과 저체온에 주의하세요.`);
  if ((hour.wind_speed_10m ?? 0) >= 40) alerts.push(`강풍(${Math.round(hour.wind_speed_10m)} km/h)이 예상됩니다. 야외 활동에 주의하세요.`);
  if ([65, 75, 82, 95].includes(hour.weather_code)) alerts.push('강한 비·눈 또는 뇌우가 예상됩니다. 이동 전 최신 예보를 확인하세요.');
  return alerts;
}
async function fetchWeather(latitude, longitude) {
  const params = new URLSearchParams({ latitude, longitude, current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m', hourly: 'precipitation_probability,apparent_temperature,weather_code,wind_speed_10m', forecast_days: '1', timezone: 'auto' });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!response.ok) throw new Error('날씨 정보를 가져오지 못했습니다.');
  return response.json();
}
function showWeather(data) {
  const current = data.current;
  const index = data.hourly.time.findIndex((time) => time >= current.time);
  const hour = Object.fromEntries(Object.entries(data.hourly).map(([key, value]) => [key, Array.isArray(value) ? value[Math.max(index, 0)] : value]));
  $('temperature').textContent = `${Math.round(current.temperature_2m)}°`;
  $('summary').textContent = weatherLabels[current.weather_code] || '날씨 정보';
  $('apparent').textContent = `${Math.round(current.apparent_temperature)}°C`;
  $('rain').textContent = `${hour.precipitation_probability ?? 0}%`;
  $('wind').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  $('updated').textContent = `${current.time.replace('T', ' ')} 기준`;
  $('weather-card').classList.remove('hidden');
  const alerts = alertsFor(hour);
  $('alerts').replaceChildren(...(alerts.length ? alerts : ['현재 설정한 위험 조건이 없습니다.']).map((text) => { const li = document.createElement('li'); li.textContent = text; return li; }));
  $('alerts-card').classList.remove('hidden');
  const signature = alerts.join('|');
  if (alerts.length && Notification.permission === 'granted' && localStorage.getItem('lastAlert') !== signature) {
    new Notification('날씨 알리미', { body: alerts[0], icon: './icon.svg' });
    localStorage.setItem('lastAlert', signature);
  }
}
async function updateWeather() {
  if (!lastPosition) return;
  try { setStatus('최신 예보를 확인하는 중…'); const data = await fetchWeather(lastPosition.latitude, lastPosition.longitude); showWeather(data); setStatus('날씨 정보가 업데이트되었습니다.'); }
  catch (error) { setStatus(error.message); }
}
function useLocation() {
  if (!navigator.geolocation) return setStatus('이 브라우저는 위치 정보를 지원하지 않습니다.');
  setStatus('현재 위치를 확인하는 중…');
  navigator.geolocation.getCurrentPosition((position) => { lastPosition = position.coords; $('place').textContent = '현재 위치'; updateWeather(); }, () => setStatus('위치 권한이 필요합니다. 브라우저 설정에서 허용한 뒤 다시 시도하세요.'), { enableHighAccuracy: false, timeout: 10000 });
}
$('location-button').addEventListener('click', useLocation);
$('notification-button').addEventListener('click', async () => { if (!('Notification' in window)) return setStatus('이 브라우저는 알림을 지원하지 않습니다.'); const permission = await Notification.requestPermission(); setStatus(permission === 'granted' ? '날씨 알림을 허용했습니다.' : '알림 권한이 허용되지 않았습니다.'); });
$('interval-select').addEventListener('change', (event) => { clearInterval(refreshTimer); const minutes = Number(event.target.value); if (minutes) refreshTimer = setInterval(updateWeather, minutes * 60 * 1000); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
