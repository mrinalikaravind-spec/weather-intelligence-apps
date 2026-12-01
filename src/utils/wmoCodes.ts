import { TemperatureUnit } from '../types/weather';

export type WeatherIconKind =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'freezing-rain'
  | 'snow'
  | 'thunderstorm';

export interface WmoConditionInfo {
  code: number;
  description: string;
  shortLabel: string;
  icon: WeatherIconKind;
  isPrecipitation: boolean;
  isStorm: boolean;
}

const WMO_CODE_MAP: Record<number, Omit<WmoConditionInfo, 'code'>> = {
  0: {
    description: 'Clear sky',
    shortLabel: 'Clear',
    icon: 'clear',
    isPrecipitation: false,
    isStorm: false,
  },
  1: {
    description: 'Mainly clear',
    shortLabel: 'Mainly clear',
    icon: 'partly-cloudy',
    isPrecipitation: false,
    isStorm: false,
  },
  2: {
    description: 'Partly cloudy',
    shortLabel: 'Partly cloudy',
    icon: 'partly-cloudy',
    isPrecipitation: false,
    isStorm: false,
  },
  3: {
    description: 'Overcast',
    shortLabel: 'Overcast',
    icon: 'cloudy',
    isPrecipitation: false,
    isStorm: false,
  },
  45: {
    description: 'Fog',
    shortLabel: 'Fog',
    icon: 'fog',
    isPrecipitation: false,
    isStorm: false,
  },
  48: {
    description: 'Depositing rime fog',
    shortLabel: 'Rime fog',
    icon: 'fog',
    isPrecipitation: false,
    isStorm: false,
  },
  51: {
    description: 'Light drizzle',
    shortLabel: 'Light drizzle',
    icon: 'drizzle',
    isPrecipitation: true,
    isStorm: false,
  },
  53: {
    description: 'Moderate drizzle',
    shortLabel: 'Drizzle',
    icon: 'drizzle',
    isPrecipitation: true,
    isStorm: false,
  },
  55: {
    description: 'Dense drizzle',
    shortLabel: 'Dense drizzle',
    icon: 'drizzle',
    isPrecipitation: true,
    isStorm: false,
  },
  56: {
    description: 'Light freezing drizzle',
    shortLabel: 'Freezing drizzle',
    icon: 'freezing-rain',
    isPrecipitation: true,
    isStorm: false,
  },
  57: {
    description: 'Dense freezing drizzle',
    shortLabel: 'Freezing drizzle',
    icon: 'freezing-rain',
    isPrecipitation: true,
    isStorm: false,
  },
  61: {
    description: 'Slight rain',
    shortLabel: 'Light rain',
    icon: 'rain',
    isPrecipitation: true,
    isStorm: false,
  },
  63: {
    description: 'Moderate rain',
    shortLabel: 'Rain',
    icon: 'rain',
    isPrecipitation: true,
    isStorm: false,
  },
  65: {
    description: 'Heavy rain',
    shortLabel: 'Heavy rain',
    icon: 'rain',
    isPrecipitation: true,
    isStorm: false,
  },
  66: {
    description: 'Light freezing rain',
    shortLabel: 'Freezing rain',
    icon: 'freezing-rain',
    isPrecipitation: true,
    isStorm: false,
  },
  67: {
    description: 'Heavy freezing rain',
    shortLabel: 'Freezing rain',
    icon: 'freezing-rain',
    isPrecipitation: true,
    isStorm: false,
  },
  71: {
    description: 'Slight snowfall',
    shortLabel: 'Light snow',
    icon: 'snow',
    isPrecipitation: true,
    isStorm: false,
  },
  73: {
    description: 'Moderate snowfall',
    shortLabel: 'Snow',
    icon: 'snow',
    isPrecipitation: true,
    isStorm: false,
  },
  75: {
    description: 'Heavy snowfall',
    shortLabel: 'Heavy snow',
    icon: 'snow',
    isPrecipitation: true,
    isStorm: false,
  },
  77: {
    description: 'Snow grains',
    shortLabel: 'Snow grains',
    icon: 'snow',
    isPrecipitation: true,
    isStorm: false,
  },
  80: {
    description: 'Slight rain showers',
    shortLabel: 'Light showers',
    icon: 'rain',
    isPrecipitation: true,
    isStorm: false,
  },
  81: {
    description: 'Moderate rain showers',
    shortLabel: 'Rain showers',
    icon: 'rain',
    isPrecipitation: true,
    isStorm: false,
  },
  82: {
    description: 'Violent rain showers',
    shortLabel: 'Heavy showers',
    icon: 'rain',
    isPrecipitation: true,
    isStorm: false,
  },
  85: {
    description: 'Slight snow showers',
    shortLabel: 'Snow showers',
    icon: 'snow',
    isPrecipitation: true,
    isStorm: false,
  },
  86: {
    description: 'Heavy snow showers',
    shortLabel: 'Heavy snow',
    icon: 'snow',
    isPrecipitation: true,
    isStorm: false,
  },
  95: {
    description: 'Thunderstorm',
    shortLabel: 'Thunderstorm',
    icon: 'thunderstorm',
    isPrecipitation: true,
    isStorm: true,
  },
  96: {
    description: 'Thunderstorm with slight hail',
    shortLabel: 'Storm & hail',
    icon: 'thunderstorm',
    isPrecipitation: true,
    isStorm: true,
  },
  99: {
    description: 'Thunderstorm with heavy hail',
    shortLabel: 'Severe storm',
    icon: 'thunderstorm',
    isPrecipitation: true,
    isStorm: true,
  },
};

export function getWmoCondition(code: number): WmoConditionInfo {
  const match = WMO_CODE_MAP[code];
  if (match) {
    return { code, ...match };
  }
  return {
    code,
    description: 'Variable conditions',
    shortLabel: 'Variable',
    icon: 'partly-cloudy',
    isPrecipitation: false,
    isStorm: false,
  };
}

export function convertTemp(celsius: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return (celsius * 9) / 5 + 32;
  }
  return celsius;
}

export function formatTemp(celsius: number, unit: TemperatureUnit, decimals = 0): string {
  const val = convertTemp(celsius, unit);
  return `${val.toFixed(decimals)}°${unit}`;
}

export function formatWind(kmh: number, unit: TemperatureUnit): string {
  if (unit === 'F') {
    const mph = kmh * 0.621371;
    return `${Math.round(mph)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}
