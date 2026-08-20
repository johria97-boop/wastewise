import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ReactNode } from "react";

const axis = {
  stroke: "var(--muted-foreground)",
  fontSize: 11,
  tickLine: false,
  axisLine: false,
};

const tooltipStyle = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    color: "var(--popover-foreground)",
    fontSize: 12,
    boxShadow: "var(--shadow-panel)",
  },
  labelStyle: { color: "var(--muted-foreground)", fontSize: 11 },
  cursor: { stroke: "var(--border)" },
};

function Frame({ height = 240, children }: { height?: number; children: ReactNode }) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        {children as never}
      </ResponsiveContainer>
    </div>
  );
}

const grid = <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />;

export function FillTrendChart({ data }: { data: { time: string; bin023: number; bin041: number; average: number }[] }) {
  return (
    <Frame>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        <defs>
          <linearGradient id="gradCyan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.55} />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
          </linearGradient>
        </defs>
        {grid}
        <XAxis dataKey="time" {...axis} />
        <YAxis {...axis} unit="%" />
        <Tooltip {...tooltipStyle} />
        <Area type="monotone" dataKey="bin023" name="BIN-023" stroke="var(--chart-1)" fill="url(#gradCyan)" strokeWidth={2} />
        <Line type="monotone" dataKey="bin041" name="BIN-041" stroke="var(--chart-3)" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="average" name="City average" stroke="var(--chart-2)" strokeDasharray="4 4" strokeWidth={2} dot={false} />
      </AreaChart>
    </Frame>
  );
}

export function ForecastChart({ data }: { data: { time: string; actual: number | null; predicted: number }[] }) {
  return (
    <Frame>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        {grid}
        <XAxis dataKey="time" {...axis} />
        <YAxis {...axis} unit="%" domain={[40, 100]} />
        <Tooltip {...tooltipStyle} />
        <Line type="monotone" dataKey="actual" name="Measured" stroke="var(--chart-1)" strokeWidth={3} dot={{ r: 3 }} />
        <Line type="monotone" dataKey="predicted" name="Predicted" stroke="var(--chart-4)" strokeDasharray="5 5" strokeWidth={2.5} dot={{ r: 3 }} />
      </LineChart>
    </Frame>
  );
}

export function WasteGenerationChart({ data }: { data: { day: string; biodegradable: number; nonBiodegradable: number }[] }) {
  return (
    <Frame>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        {grid}
        <XAxis dataKey="day" {...axis} />
        <YAxis {...axis} unit="kg" />
        <Tooltip {...tooltipStyle} />
        <Bar dataKey="biodegradable" name="Biodegradable" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
        <Bar dataKey="nonBiodegradable" name="Non-biodegradable" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </Frame>
  );
}

export function CompositionChart({ data }: { data: { name: string; value: number }[] }) {
  const colors = ["var(--chart-2)", "var(--chart-1)", "var(--chart-4)", "var(--chart-5)"];
  return (
    <Frame height={250}>
      <PieChart>
        <Tooltip {...tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 11, color: "var(--muted-foreground)" }} />
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={54} outerRadius={82} paddingAngle={3} stroke="var(--background)">
          {data.map((entry, i) => (
            <Cell key={entry.name} fill={colors[i % colors.length]} />
          ))}
        </Pie>
      </PieChart>
    </Frame>
  );
}

export function EfficiencyChart({ data }: { data: { week: string; efficiency: number; overflow: number }[] }) {
  return (
    <Frame>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        <defs>
          <linearGradient id="gradEco" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.5} />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
          </linearGradient>
        </defs>
        {grid}
        <XAxis dataKey="week" {...axis} />
        <YAxis {...axis} />
        <Tooltip {...tooltipStyle} />
        <Area type="monotone" dataKey="efficiency" name="Collection efficiency %" stroke="var(--chart-2)" fill="url(#gradEco)" strokeWidth={2} />
        <Line type="monotone" dataKey="overflow" name="Overflow incidents" stroke="var(--chart-5)" strokeWidth={2} dot={false} />
      </AreaChart>
    </Frame>
  );
}

export function ParticipationChart({ data }: { data: { month: string; reports: number; resolved: number }[] }) {
  return (
    <Frame>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        {grid}
        <XAxis dataKey="month" {...axis} />
        <YAxis {...axis} />
        <Tooltip {...tooltipStyle} />
        <Bar dataKey="reports" name="Reports" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
        <Bar dataKey="resolved" name="Resolved" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </Frame>
  );
}

export function DistanceChart({ data }: { data: { day: string; fixed: number; optimized: number }[] }) {
  return (
    <Frame>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        {grid}
        <XAxis dataKey="day" {...axis} />
        <YAxis {...axis} unit="km" />
        <Tooltip {...tooltipStyle} />
        <Line type="monotone" dataKey="fixed" name="Fixed routes" stroke="var(--chart-5)" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="optimized" name="AI-optimized" stroke="var(--chart-2)" strokeWidth={3} dot={false} />
      </LineChart>
    </Frame>
  );
}
