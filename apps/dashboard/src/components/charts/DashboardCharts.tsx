import {
	Area,
	AreaChart,
	CartesianGrid,
	Cell,
	Pie,
	PieChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";

import "./DashboardCharts.css";
import { useMemo, useState } from "react";
import type { SeverityDatum, SourceHealthDatum } from "../../adapters/metrics";
import type { ActivityDatum } from "../../adapters/activity";

const ChartHeader = ({
	title,
	description,
}: {
	title: string;
	description: string;
}) => (
	<div className="chart-header">
		<div>
			<h3>{title}</h3>
			<p>{description}</p>
		</div>
		<span className="chart-demo-badge">SAMPLE</span>
	</div>
);

interface ThreatSeverityChartProps {
	selectedSeverity: string | null;
	onSeveritySelect: (severity: string | null) => void;
	data?: SeverityDatum[];
}

const defaultSeverityData: SeverityDatum[] = [
	{ name: "Critical", value: 8, color: "#d64550" },
	{ name: "High", value: 21, color: "#e8833a" },
	{ name: "Medium", value: 34, color: "#e5b13a" },
	{ name: "Low", value: 17, color: "#5277ea" },
];

export const ThreatSeverityChart = ({
	selectedSeverity,
	onSeveritySelect,
	data = defaultSeverityData,
}: ThreatSeverityChartProps) => {
	const total = data.reduce((sum, item) => sum + item.value, 0);

	return (
		<article className="dashboard-panel chart-panel">
			<ChartHeader
				title="Threat Severity"
				description="Select a severity to filter intelligence"
			/>

			<div className="donut-chart-container">
				<ResponsiveContainer width="100%" height={230}>
					<PieChart>
						<Pie
							data={data}
							dataKey="value"
							nameKey="name"
							cx="50%"
							cy="48%"
							innerRadius={65}
							outerRadius={88}
							paddingAngle={3}
							stroke="none"
							onClick={(entry) => {
								const severity = entry.name;

								if (!severity) return;

								onSeveritySelect(
									selectedSeverity === severity ? null : severity,
								);
							}}
							style={{ cursor: "pointer" }}>
							{data.map((entry) => (
								<Cell
									key={entry.name}
									fill={entry.color}
									opacity={
										selectedSeverity && selectedSeverity !== entry.name
											? 0.3
											: 1
									}
								/>
							))}
						</Pie>

						<Tooltip />
					</PieChart>
				</ResponsiveContainer>

				<div className="donut-center">
					<strong>
						{selectedSeverity
							? data.find((item) => item.name === selectedSeverity)
									?.value
							: total}
					</strong>
					<span>{selectedSeverity || "Total threats"}</span>
				</div>
			</div>

			<div className="chart-legend">
				{data.map((item) => (
					<button
						type="button"
						className={`legend-item ${
							selectedSeverity === item.name ? "selected" : ""
						}`}
						key={item.name}
						onClick={() =>
							onSeveritySelect(
								selectedSeverity === item.name ? null : item.name,
							)
						}>
						<span className="legend-dot" style={{ background: item.color }} />
						<span>{item.name}</span>
						<strong>{item.value}</strong>
					</button>
				))}
			</div>
		</article>
	);
};

type TimeRange = 7 | 30 | 90;

const timeRanges: TimeRange[] = [7, 30, 90];

const defaultActivityData: ActivityDatum[] = generateDefaultActivityData();

function generateDefaultActivityData(): ActivityDatum[] {
	const points: ActivityDatum[] = [];
	let seed = 42;
	const next = (min: number, max: number) => {
		seed = (seed * 1103515245 + 12345) % 2147483648;
		return min + (seed % (max - min + 1));
	};
	for (let i = 89; i >= 0; i--) {
		const date = new Date(Date.UTC(2026, 10, 30));
		date.setUTCDate(date.getUTCDate() - i);
		const ingested = next(40, 90);
		const processed = ingested - next(0, 15);
		points.push({
			date: date.toISOString().slice(0, 10),
			ingested,
			processed,
		});
	}
	return points;
}

export interface ThreatActivityChartProps {
	selectedRange?: TimeRange;
	data?: ActivityDatum[];
}

const defaultSourceHealthData: SourceHealthDatum[] = [
	{ name: "Healthy", value: 12, color: "#299b75" },
	{ name: "Degraded", value: 3, color: "#e8833a" },
];

export const ThreatActivityChart = ({
	selectedRange: initialRange = 7,
	data = defaultActivityData,
}: ThreatActivityChartProps) => {
	const [selectedRange, setSelectedRange] = useState<TimeRange>(initialRange);

	const filteredActivity = useMemo(() => {
		return data.slice(-selectedRange);
	}, [selectedRange, data]);

	const tickInterval = selectedRange === 7 ? 0 : selectedRange === 30 ? 4 : 14;

	const totalIngested = filteredActivity.reduce(
		(sum, item) => sum + item.ingested,
		0,
	);

	const totalProcessed = filteredActivity.reduce(
		(sum, item) => sum + item.processed,
		0,
	);

	return (
		<article className="dashboard-panel chart-panel">
			<div className="activity-chart-heading">
				<ChartHeader
					title="Threat Intelligence Activity"
					description="Ingested versus processed intelligence"
				/>

				<div
					className="time-range-selector"
					role="group"
					aria-label="Activity chart time range">
					{timeRanges.map((range) => (
						<button
							key={range}
							type="button"
							className={`time-range-button ${
								selectedRange === range ? "active" : ""
							}`}
							aria-pressed={selectedRange === range}
							onClick={() => setSelectedRange(range)}>
							{range}D
						</button>
					))}
				</div>
			</div>

			<div className="activity-summary">
				<div>
					<span className="summary-dot ingested-dot" />
					<span>Ingested</span>
					<strong>{totalIngested.toLocaleString()}</strong>
				</div>

				<div>
					<span className="summary-dot processed-dot" />
					<span>Processed</span>
					<strong>{totalProcessed.toLocaleString()}</strong>
				</div>
			</div>

			<div className="activity-chart">
				<ResponsiveContainer width="100%" height={285}>
					<AreaChart
						data={filteredActivity}
						margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
						<defs>
							<linearGradient id="ingestedGradient" x1="0" y1="0" x2="0" y2="1">
								<stop offset="0%" stopColor="#5277ea" stopOpacity={0.3} />
								<stop offset="95%" stopColor="#5277ea" stopOpacity={0.02} />
							</linearGradient>

							<linearGradient
								id="processedGradient"
								x1="0"
								y1="0"
								x2="0"
								y2="1">
								<stop offset="0%" stopColor="#299b75" stopOpacity={0.2} />
								<stop offset="95%" stopColor="#299b75" stopOpacity={0.01} />
							</linearGradient>
						</defs>

						<CartesianGrid
							stroke="var(--border)"
							strokeDasharray="3 3"
							vertical={false}
						/>

						<XAxis
							dataKey="date"
							interval={tickInterval}
							tick={{ fill: "var(--text-muted)", fontSize: 10 }}
							axisLine={false}
							tickLine={false}
						/>

						<YAxis
							allowDecimals={false}
							tick={{ fill: "var(--text-muted)", fontSize: 11 }}
							axisLine={false}
							tickLine={false}
						/>

						<Tooltip
							contentStyle={{
								background: "var(--surface)",
								border: "1px solid var(--border)",
								borderRadius: "8px",
								color: "var(--text-primary)",
								fontSize: "12px",
							}}
						/>

						<Area
							type="monotone"
							dataKey="ingested"
							name="Ingested"
							stroke="#5277ea"
							strokeWidth={2}
							fill="url(#ingestedGradient)"
							activeDot={{ r: 5 }}
						/>

						<Area
							type="monotone"
							dataKey="processed"
							name="Processed"
							stroke="#299b75"
							strokeWidth={2}
							fill="url(#processedGradient)"
							activeDot={{ r: 5 }}
						/>
					</AreaChart>
				</ResponsiveContainer>
			</div>

			<div className="activity-range-caption">
				Showing the last {selectedRange} days · Sample data
			</div>
		</article>
	);
};

export const SourceHealthChart = ({
	data = defaultSourceHealthData,
}: {
	data?: SourceHealthDatum[];
} = {}) => {
	const total = data.reduce((sum, item) => sum + item.value, 0);

	return (
		<article className="dashboard-panel chart-panel">
			<ChartHeader
				title="Source Health"
				description="Configured intelligence feed status"
			/>

			<div className="donut-chart-container source-donut">
				<ResponsiveContainer width="100%" height={210}>
					<PieChart>
						<Pie
							data={data}
							dataKey="value"
							nameKey="name"
							cx="50%"
							cy="48%"
							innerRadius={62}
							outerRadius={84}
							paddingAngle={4}
							stroke="none">
							{data.map((entry) => (
								<Cell key={entry.name} fill={entry.color} />
							))}
						</Pie>

						<Tooltip
							formatter={(value) => [value, "Sources"]}
							contentStyle={{
								background: "var(--surface)",
								border: "1px solid var(--border)",
								borderRadius: "8px",
								color: "var(--text-primary)",
								fontSize: "12px",
							}}
						/>
					</PieChart>
				</ResponsiveContainer>

				<div className="donut-center">
					<strong>{total}</strong>
					<span>Total feeds</span>
				</div>
			</div>

			<div className="chart-legend">
				{data.map((item) => (
					<div className="legend-item" key={item.name}>
						<span className="legend-dot" style={{ background: item.color }} />
						<span>{item.name}</span>
						<strong>{item.value}</strong>
					</div>
				))}
			</div>
		</article>
	);
};
