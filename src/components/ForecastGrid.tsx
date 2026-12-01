import { Droplets } from 'lucide-react';
import { DailyForecastItem, TemperatureUnit } from '../types/weather';
import { convertTemp, formatTemp, getWmoCondition } from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';

interface ForecastGridProps {
  forecast: DailyForecastItem[];
  unit: TemperatureUnit;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
}

export function ForecastGrid({
  forecast,
  unit,
  selectedDate,
  onSelectDate,
}: ForecastGridProps) {
  const weekMin = Math.min(...forecast.map((d) => convertTemp(d.tempMin, unit)));
  const weekMax = Math.max(...forecast.map((d) => convertTemp(d.tempMax, unit)));
  const totalSpan = Math.max(weekMax - weekMin, 1);

  return (
    <section id="forecast" aria-labelledby="forecast-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2
            id="forecast-heading"
            className="text-lg sm:text-xl font-display font-semibold tracking-tight text-slate-900"
          >
            7-Day Forecast
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Daily conditions, precipitation probability, and high/low thermal range
          </p>
        </div>
        <p className="text-xs font-mono text-slate-500 tabular-nums">
          Weekly span: {Math.round(weekMin)}°{unit} – {Math.round(weekMax)}°{unit}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {forecast.map((day) => {
          const condition = getWmoCondition(day.weatherCode);
          const isSelected = selectedDate === day.date;
          const displayMin = convertTemp(day.tempMin, unit);
          const displayMax = convertTemp(day.tempMax, unit);
          const leftPct = ((displayMin - weekMin) / totalSpan) * 100;
          const widthPct = Math.max(((displayMax - displayMin) / totalSpan) * 100, 8);

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDate(day.date)}
              aria-pressed={isSelected}
              className={`text-left rounded-xl p-4 border transition-colors cursor-pointer flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isSelected
                  ? 'bg-blue-50/60 border-blue-600'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-display font-semibold text-slate-900">
                    {day.dayShort}
                  </p>
                  <p className="text-xs text-slate-500 font-mono tabular-nums">{day.dateLabel}</p>
                </div>
                <WeatherIcon code={day.weatherCode} className="w-5 h-5 shrink-0 mt-0.5" />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-700 truncate" title={condition.description}>
                  {condition.shortLabel}
                </p>
                <div className="flex items-center gap-1 text-xs text-sky-700 font-mono tabular-nums">
                  <Droplets className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{day.precipitationProbability}%</span>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="h-1.5 w-full bg-slate-100 rounded-full relative overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-blue-600 to-amber-500"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.min(widthPct, 100 - leftPct)}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-slate-500">{formatTemp(day.tempMin, unit)}</span>
                  <span className="font-semibold text-slate-900">
                    {formatTemp(day.tempMax, unit)}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
