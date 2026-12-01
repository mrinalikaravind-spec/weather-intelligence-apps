import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DailyForecastItem, TemperatureUnit } from '../types/weather';
import { convertTemp, getWmoCondition } from '../utils/wmoCodes';

interface TemperatureTrendChartProps {
  forecast: DailyForecastItem[];
  unit: TemperatureUnit;
  selectedDate: string | null;
}

interface ChartPoint {
  date: string;
  dayShort: string;
  dayLong: string;
  dateLabel: string;
  max: number;
  min: number;
  spread: number;
  precipitationProbability: number;
  conditionLabel: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: ChartPoint }>;
  unit: TemperatureUnit;
}

function TrendTooltip({ active, payload, unit }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 shadow-sm text-xs">
      <p className="font-display font-semibold text-slate-900">
        {point.dayLong} · {point.dateLabel}
      </p>
      <p className="text-slate-500 mt-0.5">{point.conditionLabel}</p>
      <div className="mt-2 pt-2 border-t border-slate-100 space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-5">
          <span className="text-slate-600">High</span>
          <span className="font-semibold text-amber-700">
            {point.max}°{unit}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="text-slate-600">Low</span>
          <span className="font-semibold text-blue-700">
            {point.min}°{unit}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="text-slate-600">Rain chance</span>
          <span className="font-medium text-slate-900">{point.precipitationProbability}%</span>
        </div>
      </div>
    </div>
  );
}

export function TemperatureTrendChart({
  forecast,
  unit,
  selectedDate,
}: TemperatureTrendChartProps) {
  const chartData: ChartPoint[] = forecast.map((item) => {
    const maxVal = Number(convertTemp(item.tempMax, unit).toFixed(1));
    const minVal = Number(convertTemp(item.tempMin, unit).toFixed(1));
    return {
      date: item.date,
      dayShort: item.dayShort,
      dayLong: item.dayLong,
      dateLabel: item.dateLabel,
      max: maxVal,
      min: minVal,
      spread: Number((maxVal - minVal).toFixed(1)),
      precipitationProbability: item.precipitationProbability,
      conditionLabel: getWmoCondition(item.weatherCode).description,
    };
  });

  const allValues = chartData.flatMap((d) => [d.max, d.min]);
  const domainMin = allValues.length > 0 ? Math.floor(Math.min(...allValues) - 3) : 0;
  const domainMax = allValues.length > 0 ? Math.ceil(Math.max(...allValues) + 3) : 30;

  const selectedPoint = selectedDate
    ? chartData.find((d) => d.date === selectedDate)
    : undefined;

  return (
    <section
      id="trend"
      aria-labelledby="trend-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2
            id="trend-heading"
            className="text-lg sm:text-xl font-display font-semibold tracking-tight text-slate-900"
          >
            7-Day Temperature Trend
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Daily maximum vs. minimum temperature trajectory
            {selectedPoint
              ? ` · Highlighting ${selectedPoint.dayLong} (${selectedPoint.max}° / ${selectedPoint.min}°${unit})`
              : ''}
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs font-medium text-slate-600 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 bg-amber-600 inline-block" aria-hidden="true" />
            <span>Max Temp (°{unit})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 bg-blue-600 inline-block" aria-hidden="true" />
            <span>Min Temp (°{unit})</span>
          </div>
        </div>
      </div>

      <div className="w-full h-[280px] sm:h-[310px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 4 }}>
            <defs>
              <linearGradient id="tempMaxGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#D97706" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#D97706" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="tempMinGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="dayShort"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748B', fontSize: 12 }}
              dy={8}
            />
            <YAxis
              domain={[domainMin, domainMax]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748B', fontSize: 12 }}
              tickFormatter={(value: number) => `${Math.round(value)}°`}
              width={48}
            />
            <Tooltip
              content={<TrendTooltip unit={unit} />}
              cursor={{ stroke: '#94A3B8', strokeWidth: 1, strokeDasharray: '3 3' }}
            />
            <Area
              type="monotone"
              dataKey="max"
              name="Max Temp"
              stroke="#D97706"
              strokeWidth={2.5}
              fill="url(#tempMaxGradient)"
              activeDot={{ r: 5, fill: '#D97706', stroke: '#FFFFFF', strokeWidth: 2 }}
              dot={{ r: 3, fill: '#D97706', strokeWidth: 0 }}
            />
            <Area
              type="monotone"
              dataKey="min"
              name="Min Temp"
              stroke="#2563EB"
              strokeWidth={2.5}
              fill="url(#tempMinGradient)"
              activeDot={{ r: 5, fill: '#2563EB', stroke: '#FFFFFF', strokeWidth: 2 }}
              dot={{ r: 3, fill: '#2563EB', strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
