import { Droplets, Thermometer, Umbrella, Wind } from 'lucide-react';
import {
  DailyForecastItem,
  ForecastResponse,
  GeocodingResult,
  TemperatureUnit,
} from '../types/weather';
import { formatTemp, formatWind, getWmoCondition } from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherCardProps {
  location: GeocodingResult;
  forecast: ForecastResponse;
  today?: DailyForecastItem;
  unit: TemperatureUnit;
}

function formatCoordinate(value: number, posLabel: string, negLabel: string): string {
  const dir = value >= 0 ? posLabel : negLabel;
  return `${Math.abs(value).toFixed(2)}°${dir}`;
}

export function CurrentWeatherCard({
  location,
  forecast,
  today,
  unit,
}: CurrentWeatherCardProps) {
  const { current } = forecast;
  const condition = getWmoCondition(current.weather_code);

  const regionParts = [location.admin1, location.country].filter(Boolean);
  const subtitleText = regionParts.join(', ');

  const localTimeStr = current.time
    ? current.time.replace('T', ' ')
    : '';

  return (
    <section
      id="overview"
      aria-labelledby="current-weather-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
        {/* Left: Location & Condition Context */}
        <div className="space-y-3">
          <div>
            <h1
              id="current-weather-heading"
              className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 text-balance"
            >
              {location.name}
              {subtitleText ? (
                <span className="font-medium text-slate-500">, {subtitleText}</span>
              ) : null}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 tabular-nums">
              <span>
                {formatCoordinate(forecast.latitude, 'N', 'S')},{' '}
                {formatCoordinate(forecast.longitude, 'E', 'W')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{forecast.timezone}</span>
              {localTimeStr && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Observed {localTimeStr}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <div className="w-11 h-11 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
              <WeatherIcon code={current.weather_code} className="w-6 h-6" />
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900">{condition.description}</p>
              {today && (
                <p className="text-xs text-slate-500 tabular-nums">
                  Today&apos;s range: High {formatTemp(today.tempMax, unit)} · Low{' '}
                  {formatTemp(today.tempMin, unit)}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Dominant Primary Temperature Anchor */}
        <div className="flex items-baseline gap-4 lg:text-right">
          <span className="text-5xl sm:text-6xl font-display font-bold tracking-tight text-slate-900 tabular-nums">
            {formatTemp(current.temperature_2m, unit)}
          </span>
        </div>
      </div>

      {/* Bottom Telemetry Strip */}
      <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Thermometer className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Feels Like</span>
          </div>
          <p className="text-xl sm:text-2xl font-mono font-semibold text-slate-900 tabular-nums">
            {formatTemp(current.apparent_temperature, unit)}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Droplets className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
            <span>Humidity</span>
          </div>
          <p className="text-xl sm:text-2xl font-mono font-semibold text-slate-900 tabular-nums">
            {Math.round(current.relative_humidity_2m)}
            <span className="text-xs font-normal text-slate-500 ml-1">%</span>
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Wind className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Wind Speed</span>
          </div>
          <p className="text-xl sm:text-2xl font-mono font-semibold text-slate-900 tabular-nums">
            {formatWind(current.wind_speed_10m, unit)}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Umbrella className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            <span>Peak Rain Chance</span>
          </div>
          <p className="text-xl sm:text-2xl font-mono font-semibold text-slate-900 tabular-nums">
            {today ? today.precipitationProbability : 0}
            <span className="text-xs font-normal text-slate-500 ml-1">%</span>
          </p>
        </div>
      </div>
    </section>
  );
}
