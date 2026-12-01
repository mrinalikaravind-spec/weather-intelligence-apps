import { FormEvent } from 'react';
import { AlertCircle, Loader2, MapPin, Search, X } from 'lucide-react';
import { GeocodingResult, TemperatureUnit, WeatherErrorState } from '../types/weather';

interface SearchToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSearchSubmit: (e: FormEvent) => void;
  onQuickCitySelect: (cityName: string) => void;
  onCandidateSelect: (candidate: GeocodingResult) => void;
  onDismissError: () => void;
  onRetry: () => void;
  unit: TemperatureUnit;
  onUnitChange: (unit: TemperatureUnit) => void;
  isLoading: boolean;
  error: WeatherErrorState | null;
  candidates: GeocodingResult[];
  activeLocationId: number | null;
}

const PRESET_CITIES = ['San Francisco', 'London', 'Tokyo', 'Reykjavik', 'Singapore'];

export function SearchToolbar({
  query,
  onQueryChange,
  onSearchSubmit,
  onQuickCitySelect,
  onCandidateSelect,
  onDismissError,
  onRetry,
  unit,
  onUnitChange,
  isLoading,
  error,
  candidates,
  activeLocationId,
}: SearchToolbarProps) {
  return (
    <section aria-label="City Search and Controls" className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <form
          onSubmit={onSearchSubmit}
          className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          noValidate
        >
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search city or region (e.g. Zurich, Austin, Kyoto)..."
              aria-label="Search city"
              className="w-full h-11 pl-10 pr-10 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="h-11 px-5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-600 text-white text-sm font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-wait whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Searching</span>
              </>
            ) : (
              <span>Search Weather</span>
            )}
          </button>
        </form>

        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
          <div
            role="group"
            aria-label="Temperature unit"
            className="inline-flex items-center p-1 bg-slate-200/75 rounded-lg"
          >
            <button
              type="button"
              onClick={() => onUnitChange('C')}
              aria-pressed={unit === 'C'}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                unit === 'C'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Celsius (°C)
            </button>
            <button
              type="button"
              onClick={() => onUnitChange('F')}
              aria-pressed={unit === 'F'}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                unit === 'F'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Fahrenheit (°F)
            </button>
          </div>
        </div>
      </div>

      {/* Quick cities & geocoding candidate switcher */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="text-slate-500 font-medium">Quick locations:</span>
          {PRESET_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              disabled={isLoading}
              onClick={() => onQuickCitySelect(city)}
              className="text-slate-700 hover:text-blue-700 hover:underline underline-offset-4 font-medium transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
            >
              {city}
            </button>
          ))}
        </div>

        {candidates.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500 inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Matches:</span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {candidates.map((item) => {
                const isActive = item.id === activeLocationId;
                const label = [item.name, item.admin1, item.country_code || item.country]
                  .filter(Boolean)
                  .join(', ');
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isLoading}
                    onClick={() => onCandidateSelect(item)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isActive
                        ? 'bg-blue-50 border-blue-200 text-blue-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Accessible Error Banner */}
      {error && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-rose-950">{error.title}</p>
              <p className="text-sm text-rose-800 mt-0.5">{error.message}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {error.type === 'NETWORK_ERROR' && (
              <button
                type="button"
                onClick={onRetry}
                className="px-3 py-1.5 text-xs font-medium text-rose-900 bg-white border border-rose-200 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Retry
              </button>
            )}
            <button
              type="button"
              onClick={onDismissError}
              className="px-3 py-1.5 text-xs font-medium text-rose-700 hover:text-rose-950 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
