import {
  DailyForecastItem,
  ForecastResponse,
  GeocodingResponse,
  GeocodingResult,
  WeatherErrorState,
} from '../types/weather';

const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

export class WeatherApiError extends Error {
  public readonly details: WeatherErrorState;

  constructor(details: WeatherErrorState) {
    super(details.message);
    this.name = 'WeatherApiError';
    this.details = details;
  }
}

export async function searchCities(query: string): Promise<GeocodingResult[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new WeatherApiError({
      type: 'EMPTY_QUERY',
      title: 'City name required',
      message: 'Enter a city name (for example: San Francisco, Tokyo, or Reykjavik) to look up weather intelligence.',
    });
  }

  const url = `${GEOCODING_ENDPOINT}?name=${encodeURIComponent(trimmed)}&count=5&language=en&format=json`;

  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new WeatherApiError({
      type: 'NETWORK_ERROR',
      title: 'Network connection failed',
      message: 'Unable to reach Open-Meteo geocoding services. Check your internet connection and try again.',
    });
  }

  if (!response.ok) {
    throw new WeatherApiError({
      type: 'NETWORK_ERROR',
      title: 'Weather service unavailable',
      message: `Open-Meteo geocoding returned status ${response.status}. Please try again in a moment.`,
    });
  }

  let data: GeocodingResponse;
  try {
    data = (await response.json()) as GeocodingResponse;
  } catch {
    throw new WeatherApiError({
      type: 'NETWORK_ERROR',
      title: 'Invalid geocoding response',
      message: 'Received an unexpected response format from Open-Meteo geocoding.',
    });
  }

  if (!data.results || data.results.length === 0) {
    throw new WeatherApiError({
      type: 'CITY_NOT_FOUND',
      title: 'City not found',
      message: `No matching locations were found for "${trimmed}". Check the spelling or try a nearby major city.`,
    });
  }

  return data.results;
}

export async function fetchWeatherForecast(
  latitude: number,
  longitude: number
): Promise<ForecastResponse> {
  const url = `${FORECAST_ENDPOINT}?latitude=${encodeURIComponent(
    latitude
  )}&longitude=${encodeURIComponent(
    longitude
  )}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;

  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new WeatherApiError({
      type: 'NETWORK_ERROR',
      title: 'Forecast fetch failed',
      message: 'Could not reach Open-Meteo forecast servers. Check your connection and retry.',
    });
  }

  if (!response.ok) {
    throw new WeatherApiError({
      type: 'NETWORK_ERROR',
      title: 'Forecast service error',
      message: `Open-Meteo forecast returned status ${response.status}. Please retry shortly.`,
    });
  }

  try {
    const data = (await response.json()) as ForecastResponse;
    if (!data.current || !data.daily || !Array.isArray(data.daily.time)) {
      throw new Error('Malformed forecast payload');
    }
    return data;
  } catch {
    throw new WeatherApiError({
      type: 'NETWORK_ERROR',
      title: 'Invalid forecast data',
      message: 'Forecast data returned by Open-Meteo was incomplete.',
    });
  }
}

export function normalizeDailyForecast(forecast: ForecastResponse): DailyForecastItem[] {
  const { daily } = forecast;
  return daily.time.map((dateStr, index) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const utcDate = new Date(Date.UTC(year, (month || 1) - 1, day || 1));

    const dayShort =
      index === 0
        ? 'Today'
        : new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(utcDate);

    const dayLong =
      index === 0
        ? 'Today'
        : new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(utcDate);

    const dateLabel = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(utcDate);

    return {
      date: dateStr,
      dayShort,
      dayLong,
      dateLabel,
      weatherCode: daily.weather_code[index] ?? 0,
      tempMax: daily.temperature_2m_max[index] ?? 0,
      tempMin: daily.temperature_2m_min[index] ?? 0,
      precipitationProbability: daily.precipitation_probability_max[index] ?? 0,
    };
  });
}
