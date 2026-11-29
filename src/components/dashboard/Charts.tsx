import type { DailyPoint } from "@/types";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function shortDate(value: string) {
  return format(parseISO(value), "d MMM", { locale: es });
}

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid rgba(120,113,108,0.25)",
  background: "rgba(255,255,255,0.97)",
  fontSize: 12,
  color: "#292524",
  boxShadow: "0 12px 32px -12px rgba(16,24,40,0.25)",
};

export function TrendChart({ data, days }: { data: DailyPoint[]; days?: number }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
          <defs>
            <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="reservationsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-3)" stopOpacity={0.32} />
              <stop offset="100%" stopColor="var(--chart-3)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={shortDate}
            tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            interval={days && days > 14 ? Math.ceil(days / 7) : 0}
          />
          <YAxis
            tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            width={44}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelFormatter={(value) => shortDate(String(value))}
            formatter={(value: number, name) => [
              value,
              name === "views" ? "Visitas" : "Reservas",
            ]}
          />
          <Area
            type="monotone"
            dataKey="views"
            stroke="var(--chart-1)"
            strokeWidth={2}
            fill="url(#viewsFill)"
            name="views"
          />
          <Area
            type="monotone"
            dataKey="reservations"
            stroke="var(--chart-3)"
            strokeWidth={2}
            fill="url(#reservationsFill)"
            name="reservations"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RevenueChart({ data }: { data: DailyPoint[] }) {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={shortDate}
            tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={44}
            tickFormatter={(value) => `$${value / 100}`}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelFormatter={(value) => shortDate(String(value))}
            formatter={(value: number) => [`$${(value / 100).toFixed(0)}`, "Recuperado"]}
          />
          <Bar dataKey="revenue_cents" radius={[6, 6, 0, 0]} maxBarSize={38}>
            {data.map((point) => (
              <Cell
                key={point.date}
                fill={point.revenue_cents > 0 ? "var(--chart-1)" : "var(--chart-grid)"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
