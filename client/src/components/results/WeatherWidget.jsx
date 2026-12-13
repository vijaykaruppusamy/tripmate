import { useCallback, useEffect, useState } from 'react';
import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSun, Droplets, RefreshCw, Sun, Wind } from 'lucide-react';
import { weatherApi } from '../../api/endpoints';

function WeatherIcon({ type, className = 'h-5 w-5' }) {
  if (type === 'sun') return <Sun className={className} aria-hidden="true" />;
  if (type === 'cloud') return <Cloud className={className} aria-hidden="true" />;
  if (type === 'fog') return <CloudFog className={className} aria-hidden="true" />;
  if (type === 'rain') return <CloudRain className={className} aria-hidden="true" />;
  if (type === 'storm') return <CloudLightning className={className} aria-hidden="true" />;
  return <CloudSun className={className} aria-hidden="true" />;
}

export function WeatherWidget({ coordinates, destinationName }) {
  const [weather, setWeather] = useState(null);
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const loadWeather = useCallback(async () => {
    if (!coordinates?.lat || !coordinates?.lng) return;
    setStatus('loading');
    setErrorMsg('');
    try {
      const data = await weatherApi.forecast({
        lat: coordinates.lat,
        lng: coordinates.lng,
        destination: destinationName,
      });
      setWeather(data.weather);
      setStatus('success');
    } catch (err) {
      setErrorMsg(err.message || 'Live weather forecast unavailable');
      setStatus('error');
    }
  }, [coordinates?.lat, coordinates?.lng, destinationName]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  if (!coordinates?.lat || !coordinates?.lng) return null;

  if (status === 'loading') {
    return (
      <div
        role="status"
        aria-label="Loading weather forecast"
        className="animate-pulse rounded-2xl border border-sand-200 bg-white p-4 dark:border-obsidian-800 dark:bg-obsidian-900"
      >
        <div className="h-5 w-44 rounded bg-sand-200 dark:bg-obsidian-800" />
        <div className="mt-3 grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="h-14 rounded-xl bg-sand-100 dark:bg-obsidian-850" />
          ))}
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div
        role="alert"
        className="flex items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-white p-4 text-sm dark:border-obsidian-800 dark:bg-obsidian-900"
      >
        <span className="text-ink-700 dark:text-sand-200">{errorMsg}</span>
        <button
          type="button"
          onClick={loadWeather}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sand-100 px-3 py-1.5 text-xs font-semibold text-ink-900 hover:bg-sand-200 dark:bg-obsidian-800 dark:text-sand-100"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  if (!weather) return null;

  return (
    <div className="rounded-2xl border border-sand-200 bg-white p-4 sm:p-5 dark:border-obsidian-800 dark:bg-obsidian-900">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coastal-600/10 text-coastal-600 dark:bg-coastal-400/15 dark:text-coastal-400">
            <WeatherIcon type={weather.current.icon} className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-sand-300">
              Live Weather · {destinationName} ({weather.source})
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-ink-900 dark:text-sand-100">
                {weather.current.temperatureC}°C
              </span>
              <span className="text-sm font-medium text-ink-700 dark:text-sand-200">
                {weather.current.condition}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-ink-700 dark:text-sand-300">
          <span className="inline-flex items-center gap-1">
            <Droplets className="h-4 w-4 text-coastal-600 dark:text-coastal-400" aria-hidden="true" />
            Humidity {weather.current.humidityPct}%
          </span>
          <span className="inline-flex items-center gap-1">
            <Wind className="h-4 w-4 text-terracotta-600 dark:text-terracotta-500" aria-hidden="true" />
            Wind {weather.current.windKmh} km/h
          </span>
        </div>
      </div>

      {weather.daily?.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {weather.daily.map((day) => (
            <div
              key={day.date}
              className="flex flex-col items-center rounded-xl border border-sand-100 bg-sand-50/80 px-2 py-2.5 text-center dark:border-obsidian-800 dark:bg-obsidian-950"
            >
              <span className="text-[11px] font-semibold text-ink-500 dark:text-sand-300">
                {new Date(day.date).toLocaleDateString('en-IN', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                })}
              </span>
              <WeatherIcon
                type={day.icon}
                className="my-1.5 h-4 w-4 text-saffron-600 dark:text-saffron-400"
              />
              <span className="text-xs font-bold text-ink-900 dark:text-sand-100">
                {day.tempMaxC}° / {day.tempMinC}°
              </span>
              <span className="text-[10px] text-ink-500 dark:text-sand-300">
                {day.rainChancePct}% rain
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
