export type TemperatureUnit = 'C' | 'F';

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country_code?: string;
  country?: string;
  admin1?: string;
  timezone?: string;
  population?: number;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
  generationtime_ms?: number;
}

export interface CurrentWeather {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  weather_code: number;
  wind_speed_10m: number;
}

export interface DailyForecastRaw {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_probability_max: (number | null)[];
}

export interface ForecastResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_units: {
    temperature_2m: string;
    relative_humidity_2m: string;
    apparent_temperature: string;
    wind_speed_10m: string;
  };
  current: CurrentWeather;
  daily: DailyForecastRaw;
}

export interface DailyForecastItem {
  date: string;
  dayShort: string;
  dayLong: string;
  dateLabel: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationProbability: number;
}

export type RecommendationStatus = 'ideal' | 'advisory' | 'caution';

export interface PlanningRecommendation {
  id: 'clothing' | 'rain' | 'outdoor';
  category: string;
  headline: string;
  detail: string;
  basis: string;
  status: RecommendationStatus;
  statusLabel: string;
}

export type WeatherErrorType = 'EMPTY_QUERY' | 'CITY_NOT_FOUND' | 'NETWORK_ERROR';

export interface WeatherErrorState {
  type: WeatherErrorType;
  title: string;
  message: string;
}
