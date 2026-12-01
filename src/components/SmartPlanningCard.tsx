import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Info,
  Shirt,
  Umbrella,
} from 'lucide-react';
import {
  CurrentWeather,
  DailyForecastItem,
  PlanningRecommendation,
  RecommendationStatus,
  TemperatureUnit,
} from '../types/weather';
import { buildSmartRecommendations } from '../utils/recommendations';

interface SmartPlanningCardProps {
  current: CurrentWeather;
  forecast: DailyForecastItem[];
  unit: TemperatureUnit;
  cityName: string;
}

function getCategoryIcon(id: PlanningRecommendation['id']) {
  switch (id) {
    case 'clothing':
      return <Shirt className="w-4 h-4 text-slate-700" aria-hidden="true" />;
    case 'rain':
      return <Umbrella className="w-4 h-4 text-blue-600" aria-hidden="true" />;
    case 'outdoor':
      return <Compass className="w-4 h-4 text-amber-600" aria-hidden="true" />;
  }
}

function getStatusIndicator(status: RecommendationStatus, label: string) {
  switch (status) {
    case 'ideal':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'advisory':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
          <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'caution':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
  }
}

export function SmartPlanningCard({
  current,
  forecast,
  unit,
  cityName,
}: SmartPlanningCardProps) {
  const today = forecast[0];
  const recommendations = buildSmartRecommendations(current, today, forecast, unit);

  return (
    <section
      id="planning"
      aria-labelledby="planning-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-6 border-b border-slate-200">
        <div>
          <h2
            id="planning-heading"
            className="text-lg sm:text-xl font-display font-semibold tracking-tight text-slate-900"
          >
            Smart Planning Recommendations
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Practical attire, rain gear, and outdoor guidance calibrated for {cityName}
          </p>
        </div>
        <p className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
          Derived from live temp · wind · precipitation probability
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 pt-6">
        {recommendations.map((rec, index) => (
          <div
            key={rec.id}
            className={`flex flex-col justify-between gap-4 ${
              index === 0
                ? 'pb-6 lg:pb-0 lg:pr-6'
                : index === 1
                ? 'py-6 lg:py-0 lg:px-6'
                : 'pt-6 lg:pt-0 lg:pl-6'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-600">
                  {getCategoryIcon(rec.id)}
                  <span>{rec.category}</span>
                </div>
                {getStatusIndicator(rec.status, rec.statusLabel)}
              </div>

              <h3 className="text-base font-display font-semibold text-slate-900 leading-snug">
                {rec.headline}
              </h3>

              <p className="text-sm text-slate-600 leading-relaxed">{rec.detail}</p>
            </div>

            <p className="text-xs font-mono text-slate-500 tabular-nums pt-2 border-t border-slate-100">
              {rec.basis}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
