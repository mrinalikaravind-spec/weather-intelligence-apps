import { FormEvent, useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { ForecastGrid } from './components/ForecastGrid';
import { SearchToolbar } from './components/SearchToolbar';
import { SmartPlanningCard } from './components/SmartPlanningCard';
import { TemperatureTrendChart } from './components/TemperatureTrendChart';
import {
  fetchWeatherForecast,
  normalizeDailyForecast,
  searchCities,
  WeatherApiError,
} from './services/openMeteo';
import {
  DailyForecastItem,
  ForecastResponse,
  GeocodingResult,
  TemperatureUnit,
  WeatherErrorState,
} from './types/weather';

const DEFAULT_CITY = 'San Francisco';

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading weather intelligence">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 h-60 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className="space-y-3">
            <div className="h-7 w-56 bg-slate-200 rounded" />
            <div className="h-4 w-72 bg-slate-100 rounded" />
          </div>
          <div className="h-14 w-28 bg-slate-200 rounded" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-slate-100">
          {[0, 1, 2, 3].map((slot) => (
            <div key={slot} className="space-y-2">
              <div className="h-3 w-20 bg-slate-100 rounded" />
              <div className="h-6 w-16 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {[0, 1, 2, 3, 4, 5, 6].map((slot) => (
          <div
            key={slot}
            className="bg-white border border-slate-200 rounded-xl p-4 h-40 flex flex-col justify-between"
          >
            <div className="h-4 w-16 bg-slate-200 rounded" />
            <div className="h-3 w-20 bg-slate-100 rounded" />
            <div className="h-4 w-full bg-slate-100 rounded" />
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 h-[340px]" />
    </div>
  );
}

export default function App() {
  const [query, setQuery] = useState<string>(DEFAULT_CITY);
  const [unit, setUnit] = useState<TemperatureUnit>('C');
  const [candidates, setCandidates] = useState<GeocodingResult[]>([]);
  const [activeLocation, setActiveLocation] = useState<GeocodingResult | null>(null);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [dailyForecast, setDailyForecast] = useState<DailyForecastItem[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<WeatherErrorState | null>(null);
  const [lastAttemptedCity, setLastAttemptedCity] = useState<string>(DEFAULT_CITY);

  const loadForecastForLocation = useCallback(async (location: GeocodingResult) => {
    const forecastData = await fetchWeatherForecast(location.latitude, location.longitude);
    const normalizedDaily = normalizeDailyForecast(forecastData);
    setActiveLocation(location);
    setForecast(forecastData);
    setDailyForecast(normalizedDaily);
    setSelectedDate(normalizedDaily[0]?.date ?? null);
  }, []);

  const executeCitySearch = useCallback(
    async (cityInput: string) => {
      setLastAttemptedCity(cityInput);
      setError(null);
      setIsLoading(true);

      try {
        const matches = await searchCities(cityInput);
        setCandidates(matches);
        await loadForecastForLocation(matches[0]);
      } catch (err) {
        if (err instanceof WeatherApiError) {
          setError(err.details);
        } else {
          setError({
            type: 'NETWORK_ERROR',
            title: 'Unexpected error',
            message: 'Unable to load weather data. Please try again.',
          });
        }
      } finally {
        setIsLoading(false);
      }
    },
    [loadForecastForLocation]
  );

  useEffect(() => {
    void executeCitySearch(DEFAULT_CITY);
  }, [executeCitySearch]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    void executeCitySearch(query);
  };

  const handleQuickCitySelect = (cityName: string) => {
    setQuery(cityName);
    void executeCitySearch(cityName);
  };

  const handleCandidateSelect = async (candidate: GeocodingResult) => {
    setError(null);
    setIsLoading(true);
    try {
      await loadForecastForLocation(candidate);
    } catch (err) {
      if (err instanceof WeatherApiError) {
        setError(err.details);
      } else {
        setError({
          type: 'NETWORK_ERROR',
          title: 'Forecast load failed',
          message: 'Unable to fetch forecast for the selected location.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    if (activeLocation) {
      void handleCandidateSelect(activeLocation);
    } else {
      void executeCitySearch(lastAttemptedCity || DEFAULT_CITY);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-slate-900">
      {/* Three-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Skylens
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#overview"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#forecast"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              7-Day
            </a>
            <a
              href="#trend"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Trend
            </a>
            <a
              href="#planning"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Planning
            </a>
          </nav>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            className="px-4 py-2 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <SearchToolbar
          query={query}
          onQueryChange={setQuery}
          onSearchSubmit={handleSearchSubmit}
          onQuickCitySelect={handleQuickCitySelect}
          onCandidateSelect={handleCandidateSelect}
          onDismissError={() => setError(null)}
          onRetry={handleRefresh}
          unit={unit}
          onUnitChange={setUnit}
          isLoading={isLoading}
          error={error}
          candidates={candidates}
          activeLocationId={activeLocation?.id ?? null}
        />

        {isLoading && !forecast ? (
          <LoadingSkeleton />
        ) : activeLocation && forecast ? (
          <div className="space-y-6">
            <CurrentWeatherCard
              location={activeLocation}
              forecast={forecast}
              today={dailyForecast[0]}
              unit={unit}
            />

            <ForecastGrid
              forecast={dailyForecast}
              unit={unit}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />

            <TemperatureTrendChart
              forecast={dailyForecast}
              unit={unit}
              selectedDate={selectedDate}
            />

            <SmartPlanningCard
              current={forecast.current}
              forecast={dailyForecast}
              unit={unit}
              cityName={activeLocation.name}
            />
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <h2 className="text-lg font-display font-semibold text-slate-900">
              No weather data loaded
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Search for any city above or pick a quick location to view current conditions, a 7-day
              temperature trend, and planning guidance.
            </p>
            <button
              type="button"
              onClick={() => handleQuickCitySelect(DEFAULT_CITY)}
              className="mt-2 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Load San Francisco
            </button>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>Skylens Weather Intelligence</p>
          <p>Meteorological &amp; geocoding data provided by Open-Meteo</p>
        </div>
      </footer>
    </div>
  );
}
