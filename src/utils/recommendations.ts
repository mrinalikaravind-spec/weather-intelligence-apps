import {
  CurrentWeather,
  DailyForecastItem,
  PlanningRecommendation,
  TemperatureUnit,
} from '../types/weather';
import { formatTemp, formatWind, getWmoCondition } from './wmoCodes';

export function buildSmartRecommendations(
  current: CurrentWeather,
  today: DailyForecastItem | undefined,
  weeklyForecast: DailyForecastItem[],
  unit: TemperatureUnit
): PlanningRecommendation[] {
  const effectiveTemp = current.apparent_temperature;
  const maxTemp = today ? today.tempMax : current.temperature_2m;
  const minTemp = today ? today.tempMin : current.temperature_2m;
  const diurnalSwing = maxTemp - minTemp;
  const precipProb = today ? today.precipitationProbability : 0;
  const windSpeed = current.wind_speed_10m;
  const condition = getWmoCondition(current.weather_code);
  const todayCondition = today ? getWmoCondition(today.weatherCode) : condition;

  // 1. Clothing & Layering
  let clothingHeadline = '';
  let clothingDetail = '';
  let clothingStatus: PlanningRecommendation['status'] = 'ideal';
  let clothingStatusLabel = 'Balanced';

  if (effectiveTemp <= 2) {
    clothingHeadline = 'Insulated winter coat & thermal base layers';
    clothingDetail = `Feels like ${formatTemp(effectiveTemp, unit)} right now. Wear a wind-blocking outer coat, warm mid-layer, and gloves or scarf for exposed skin.`;
    clothingStatus = 'caution';
    clothingStatusLabel = 'Cold Weather';
  } else if (effectiveTemp <= 11) {
    clothingHeadline = 'Structured jacket over warm mid-layers';
    clothingDetail = `Cool air (${formatTemp(effectiveTemp, unit)} feels-like) calls for a fleece, knit sweater, and closed-toe shoes.`;
    clothingStatus = 'advisory';
    clothingStatusLabel = 'Layered';
  } else if (effectiveTemp <= 19) {
    clothingHeadline = 'Light jacket or cardigan with breathable layers';
    clothingDetail = `Mild conditions around ${formatTemp(current.temperature_2m, unit)}. A packable overshirt or light windbreaker handles morning and evening dips.`;
    clothingStatus = 'ideal';
    clothingStatusLabel = 'Comfortable';
  } else if (effectiveTemp <= 27) {
    clothingHeadline = 'Light breathable cotton or linen essentials';
    clothingDetail = `Warm comfort at ${formatTemp(current.temperature_2m, unit)}. Single-layer breathable fabrics are ideal; carry sunglasses during peak sun.`;
    clothingStatus = 'ideal';
    clothingStatusLabel = 'Warm';
  } else {
    clothingHeadline = 'Ultra-lightweight fabrics & sun protection';
    clothingDetail = `Heat index feels like ${formatTemp(effectiveTemp, unit)}. Choose loose light-colored garments, a wide-brim hat, and UV-filtering eyewear.`;
    clothingStatus = 'caution';
    clothingStatusLabel = 'High Heat';
  }

  if (diurnalSwing >= 10) {
    clothingDetail += ` Expect a ${Math.round(unit === 'F' ? diurnalSwing * 1.8 : diurnalSwing)}°${unit} swing between today's low (${formatTemp(minTemp, unit)}) and high (${formatTemp(maxTemp, unit)}).`;
  }

  if (windSpeed >= 25 && effectiveTemp < 22) {
    clothingDetail += ' Add a wind-resistant outer shell to reduce wind chill.';
  }

  // 2. Umbrella & Rain Gear
  let rainHeadline = '';
  let rainDetail = '';
  let rainStatus: PlanningRecommendation['status'] = 'ideal';
  let rainStatusLabel = 'Dry Outlook';

  const isWetNow = condition.isPrecipitation || todayCondition.isPrecipitation;
  const isSnowOrFreeze =
    condition.icon === 'snow' ||
    condition.icon === 'freezing-rain' ||
    todayCondition.icon === 'snow' ||
    todayCondition.icon === 'freezing-rain';

  if (isSnowOrFreeze && (precipProb >= 40 || isWetNow)) {
    rainHeadline = 'Waterproof insulated shell & traction footwear';
    rainDetail = `${todayCondition.description} expected with a ${precipProb}% precipitation chance. Choose water-resistant boots with grip over an umbrella in wintry conditions.`;
    rainStatus = 'caution';
    rainStatusLabel = 'Winter Precip';
  } else if (condition.isStorm || todayCondition.isStorm) {
    rainHeadline = 'Waterproof shell & sturdy storm protection';
    rainDetail = `${todayCondition.description} signaled (${precipProb}% probability). A hooded waterproof jacket is safer than an umbrella if gusts accompany storms.`;
    rainStatus = 'caution';
    rainStatusLabel = 'Storm Alert';
  } else if (precipProb >= 60 || isWetNow) {
    rainHeadline = 'Carry a full umbrella & water-resistant outer layer';
    rainDetail = `High rain likelihood today (${precipProb}% peak probability, ${condition.description.toLowerCase()}). Plan covered transit and protect electronics.`;
    rainStatus = 'caution';
    rainStatusLabel = 'Rain Likely';
  } else if (precipProb >= 30) {
    rainHeadline = 'Pack a compact travel umbrella just in case';
    rainDetail = `Moderate ${precipProb}% chance of passing showers today. Keep a foldable umbrella or water-repellent hood in your day bag.`;
    rainStatus = 'advisory';
    rainStatusLabel = 'Passing Showers';
  } else {
    const nextWetDay = weeklyForecast.slice(1).find((d) => d.precipitationProbability >= 50);
    rainHeadline = 'No umbrella needed today';
    rainDetail = `Low precipitation risk (${precipProb}% probability).`;
    if (nextWetDay) {
      rainDetail += ` Rain chances rise later on ${nextWetDay.dayLong} (${nextWetDay.precipitationProbability}%).`;
    } else {
      rainDetail += ' Dry skies hold across the upcoming week.';
    }
    rainStatus = 'ideal';
    rainStatusLabel = 'Clear & Dry';
  }

  // 3. Outdoor Activity & Travel
  let outdoorHeadline = '';
  let outdoorDetail = '';
  let outdoorStatus: PlanningRecommendation['status'] = 'ideal';
  let outdoorStatusLabel = 'Optimal';

  if (condition.isStorm || todayCondition.isStorm) {
    outdoorHeadline = 'Shift outdoor plans indoors & monitor radar';
    outdoorDetail = `Active or forecasted ${todayCondition.description.toLowerCase()}. Avoid exposed ridges, open water, and cycling during storm windows.`;
    outdoorStatus = 'caution';
    outdoorStatusLabel = 'Indoor Priority';
  } else if (windSpeed >= 38) {
    outdoorHeadline = 'High wind advisory for cycling & exposed trails';
    outdoorDetail = `Sustained winds near ${formatWind(windSpeed, unit)} can destabilize bikes and umbrellas. Favor sheltered urban routes or indoor workouts.`;
    outdoorStatus = 'caution';
    outdoorStatusLabel = 'Windy';
  } else if (condition.icon === 'fog') {
    outdoorHeadline = 'Reduced visibility for morning commutes & drives';
    outdoorDetail = `Foggy conditions with ${current.relative_humidity_2m}% humidity. Allow extra braking distance and use high-visibility gear when running or cycling.`;
    outdoorStatus = 'advisory';
    outdoorStatusLabel = 'Low Visibility';
  } else if (effectiveTemp >= 31) {
    outdoorHeadline = 'Schedule outdoor exercise before 9 AM or after dusk';
    outdoorDetail = `High thermal load (${formatTemp(effectiveTemp, unit)} feels-like). Carry extra water, take shaded breaks, and avoid peak midday exertion.`;
    outdoorStatus = 'caution';
    outdoorStatusLabel = 'Heat Caution';
  } else if (precipProb >= 65) {
    outdoorHeadline = 'Plan flexible indoor backups for outdoor errands';
    outdoorDetail = `Wet surfaces and ${precipProb}% rain probability favor covered venues, transit over walking, and shorter outdoor windows.`;
    outdoorStatus = 'advisory';
    outdoorStatusLabel = 'Wet Conditions';
  } else if (windSpeed >= 24) {
    outdoorHeadline = 'Breezy conditions—great for brisk walks, plan wind cover';
    outdoorDetail = `Winds at ${formatWind(windSpeed, unit)} create noticeable resistance on open paths. Choose sheltered parks or wooded trails.`;
    outdoorStatus = 'advisory';
    outdoorStatusLabel = 'Breezy';
  } else if (effectiveTemp <= 3) {
    outdoorHeadline = 'Short outdoor sessions with warm-up & dry layers';
    outdoorDetail = `Crisp sub-freezing feel (${formatTemp(effectiveTemp, unit)}). Watch for slick patches on shaded sidewalks if moisture is present.`;
    outdoorStatus = 'advisory';
    outdoorStatusLabel = 'Brisk';
  } else {
    outdoorHeadline = 'Prime window for outdoor dining, running, or transit';
    outdoorDetail = `Calm winds (${formatWind(windSpeed, unit)}), ${current.relative_humidity_2m}% humidity, and comfortable temperatures make all-day outdoor plans effortless.`;
    outdoorStatus = 'ideal';
    outdoorStatusLabel = 'Optimal';
  }

  return [
    {
      id: 'clothing',
      category: 'Clothing & Layering',
      headline: clothingHeadline,
      detail: clothingDetail,
      basis: `Feels like ${formatTemp(effectiveTemp, unit)} · Range ${formatTemp(minTemp, unit)}–${formatTemp(maxTemp, unit)}`,
      status: clothingStatus,
      statusLabel: clothingStatusLabel,
    },
    {
      id: 'rain',
      category: 'Umbrella & Rain Gear',
      headline: rainHeadline,
      detail: rainDetail,
      basis: `Peak rain chance ${precipProb}% · ${todayCondition.shortLabel}`,
      status: rainStatus,
      statusLabel: rainStatusLabel,
    },
    {
      id: 'outdoor',
      category: 'Outdoor Activity',
      headline: outdoorHeadline,
      detail: outdoorDetail,
      basis: `Wind ${formatWind(windSpeed, unit)} · Humidity ${current.relative_humidity_2m}%`,
      status: outdoorStatus,
      statusLabel: outdoorStatusLabel,
    },
  ];
}
