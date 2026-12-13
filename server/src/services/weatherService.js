import { AppError } from '../utils/AppError.js';

function mapWmoCode(code) {
  if (code === 0) return { label: 'Clear sky', icon: 'sun' };
  if ([1, 2].includes(code)) return { label: 'Partly cloudy', icon: 'cloud-sun' };
  if (code === 3) return { label: 'Overcast', icon: 'cloud' };
  if ([45, 48].includes(code)) return { label: 'Misty / Foggy', icon: 'fog' };
  if ([51, 53, 55, 56, 57].includes(code)) return { label: 'Light drizzle', icon: 'rain' };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { label: 'Rain showers', icon: 'rain' };
  }
  if ([95, 96, 99].includes(code)) return { label: 'Thunderstorm', icon: 'storm' };
  return { label: 'Variable skies', icon: 'cloud-sun' };
}

/**
 * Fetches live current conditions and 5-day forecast from Open-Meteo (free, no key needed).
 */
export async function fetchWeatherForecast({ lat, lng, locationName = '' }) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(lat));
  url.searchParams.set('longitude', String(lng));
  url.searchParams.set(
    'current',
    'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m'
  );
  url.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
  );
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '5');

  let response;
  try {
    response = await fetch(url.toString(), {
      signal: AbortSignal.timeout(7000),
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    throw new AppError(
      `Weather service request failed: ${error.message}`,
      502,
      'WEATHER_UNAVAILABLE'
    );
  }

  if (!response.ok) {
    throw new AppError(
      `Weather provider returned status ${response.status}`,
      502,
      'WEATHER_UPSTREAM_ERROR'
    );
  }

  const json = await response.json();
  if (!json.current || !json.daily) {
    throw new AppError('Incomplete weather forecast payload received', 502, 'WEATHER_INVALID');
  }

  const currentInfo = mapWmoCode(json.current.weather_code);
  const daily = (json.daily.time || []).map((date, idx) => {
    const info = mapWmoCode(json.daily.weather_code?.[idx]);
    return {
      date,
      tempMaxC: Math.round(json.daily.temperature_2m_max?.[idx] ?? 0),
      tempMinC: Math.round(json.daily.temperature_2m_min?.[idx] ?? 0),
      rainChancePct: json.daily.precipitation_probability_max?.[idx] ?? 0,
      condition: info.label,
      icon: info.icon,
    };
  });

  return {
    locationName,
    coordinates: { lat, lng },
    source: 'Open-Meteo',
    current: {
      temperatureC: Math.round(json.current.temperature_2m),
      feelsLikeC: Math.round(json.current.apparent_temperature),
      humidityPct: json.current.relative_humidity_2m,
      windKmh: Math.round(json.current.wind_speed_10m),
      condition: currentInfo.label,
      icon: currentInfo.icon,
    },
    daily,
  };
}
