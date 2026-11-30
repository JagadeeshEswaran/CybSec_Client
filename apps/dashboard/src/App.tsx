import {
	ShieldAlert,
	Bug,
	RadioTower,
	Globe,
	ArrowUpRight,
	ArrowRight,
	AlertTriangle,
	Activity,
	Clock3,
	ExternalLink,
	Loader,
	X,
	Search,
} from "lucide-react";

import "./App.css";
import {
	SourceHealthChart,
	ThreatActivityChart,
	ThreatSeverityChart,
} from "./components/charts/DashboardCharts";
import { useCallback, useEffect, useMemo, useState } from "react";
import IntelligenceDrawer from "./components/IntelligenceDrawer/IntelligenceDrawer";
import { createApiClient } from "./api";
import {
	adaptThreatsToIntelligence,
	type IntelligenceItem,
} from "./adapters/intelligence";
import {
	adaptMetrics,
	type Metric,
	type SeverityDatum,
} from "./adapters/metrics";
import { generateActivityData, type ActivityDatum } from "./adapters/activity";
import type { Threat } from "@cybsec/contracts";

const severityClass: Record<string, string> = {
	Critical: "severity-critical",
	High: "severity-high",
	Medium: "severity-medium",
	Low: "severity-low",
};

export interface DashboardAppProps {
	onNavigate?: (module: "catalog" | "tracker" | "feeds") => void;
}

function App({ onNavigate }: DashboardAppProps) {
	const [metrics, setMetrics] = useState<Metric[]>([]);
	const [intelligence, setIntelligence] = useState<IntelligenceItem[]>([]);
	const [severityData, setSeverityData] = useState<SeverityDatum[]>([]);
	const [sourceHealthData, setSourceHealthData] = useState<
		{ name: string; value: number; color: string }[]
	>([]);
	const [activityData, setActivityData] = useState<ActivityDatum[]>([]);
	const [search, setSearch] = useState("");
	const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null);
	const [selectedIntelligence, setSelectedIntelligence] = useState<IntelligenceItem | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Fetch all data from API
	useEffect(() => {
		const loadDashboardData = async () => {
			try {
				setLoading(true);
				const api = createApiClient();

				// Fetch metrics
				const dashboardMetrics = await api.dashboard.getMetrics();
				const adaptedMetrics = adaptMetrics(dashboardMetrics);
				setMetrics(adaptedMetrics);

				// Fetch threats for intelligence items and severity data
				const threatsResponse = await api.threats.list();
				const threats = threatsResponse.items as unknown as Threat[];
				const adaptedIntelligence = adaptThreatsToIntelligence(threats);
				setIntelligence(adaptedIntelligence);

				// Derive severity data from threats
				const severityCounts = threats.reduce(
					(acc, t) => {
						const sev = (t.severity || "low").toLowerCase();
						acc[sev as keyof typeof acc] = (acc[sev as keyof typeof acc] || 0) + 1;
						return acc;
					},
					{ critical: 0, high: 0, medium: 0, low: 0, info: 0 }
				);
				const adaptedSeverityData: SeverityDatum[] = [
					{ name: "Critical", value: severityCounts.critical, color: "#d64550" },
					{ name: "High", value: severityCounts.high, color: "#e8833a" },
					{ name: "Medium", value: severityCounts.medium, color: "#e5b13a" },
					{ name: "Low", value: severityCounts.low, color: "#5277ea" },
				];
				setSeverityData(adaptedSeverityData);

				// Fetch feeds for source health
				const feeds = await api.feeds.list();
				setSourceHealthData([
					{ name: "Healthy", value: feeds.filter((f) => f.isActive).length, color: "#299b75" },
					{ name: "Degraded", value: feeds.length - feeds.filter((f) => f.isActive).length, color: "#e8833a" },
				]);

				// Generate activity data based on threat count
				const activity = generateActivityData(90, threats.length);
				setActivityData(activity);

				setError(null);
			} catch (err) {
				console.error("Failed to load dashboard data:", err);
				setError("Failed to load dashboard data. Check that the API is running.");
			} finally {
				setLoading(false);
			}
		};

		loadDashboardData();
	}, []);

	const filteredIntelligence = useMemo(() => {
		const query = search.trim().toLowerCase();

		return intelligence
			.filter((item) => {
				const matchesSearch =
					!query ||
					[item.id, item.title, item.category].some(
						(value) => value.toLowerCase().includes(query),
					);

				const matchesSeverity = !selectedSeverity || item.severity === (selectedSeverity as any);

				return matchesSearch && matchesSeverity;
			})
			.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
	}, [intelligence, search, selectedSeverity]);

	const closeDrawer = useCallback(() => setSelectedIntelligence(null), []);

	const clearFilters = () => {
		setSearch("");
		setSelectedSeverity(null);
	};

	const hasActiveFilters = search !== "" || selectedSeverity !== null;

	const metricIcons = {
		"Critical Threats": ShieldAlert,
		"Tracked CVEs": Bug,
		"Active Feeds": RadioTower,
		"Intelligence Sources": Globe,
	};

	const metricColors = {
		"Critical Threats": "danger",
		"Tracked CVEs": "primary",
		"Active Feeds": "success",
		"Intelligence Sources": "warning",
	};

	return (
		<main className="dashboard-content">
			<section className="dashboard-heading">
				<div>
					<div className="eyebrow">
						<Activity size={14} />
						SECURITY INTELLIGENCE
					</div>

					<h2>Security Overview</h2>

					<p>
						Monitor emerging cyber threats, vulnerabilities and intelligence
						activity from one place.
					</p>
				</div>

				<div className="dashboard-updated">
					<span className="live-indicator" />
					Connected to API
				</div>
			</section>

			{loading && (
				<div className="dashboard-loading-overlay">
					<div className="dashboard-loading-content">
						<Loader size={24} />
						<span>Loading dashboard data...</span>
					</div>
				</div>
			)}

			{error && (
				<div className="dashboard-error-alert" role="alert">
					<X size={18} />
					<span>{error}</span>
				</div>
			)}

			<div className={loading || error ? "dashboard-main-blurred" : ""}>
				<section className="metrics-grid">
					{metrics.map((metric) => {
						const Icon = metricIcons[metric.label as keyof typeof metricIcons] || ShieldAlert;
						const colorClass = metricColors[metric.label as keyof typeof metricColors] || "primary";

						return (
							<article className="metric-card" key={metric.label}>
								<div className="metric-top">
									<span>{metric.label}</span>

									<div className={`metric-icon ${colorClass}`}>
										<Icon size={19} />
									</div>
								</div>

								<div className="metric-value">{metric.value}</div>

								<div className="metric-bottom">
									<span>{metric.description}</span>
									{metric.trend && <small>{metric.trend}</small>}
								</div>
							</article>
						);
					})}
				</section>

				{/* Priority intelligence */}
				<section className="priority-card">
					<div className="priority-icon">
						<AlertTriangle size={21} />
					</div>

					<div className="priority-content">
						<div className="priority-label">
							PRIORITY INTELLIGENCE
							{filteredIntelligence.some((i) => i.severity === "Critical") && (
								<span className="priority-alert">Critical alerts</span>
							)}
						</div>

						<h3>
							{filteredIntelligence.some((i) => i.severity === "Critical")
								? "Critical intelligence requires attention"
								: "Threat inventory is stable"}
						</h3>

						<p>
							{filteredIntelligence.some((i) => i.severity === "Critical")
								? "Review newly discovered critical-severity intelligence and prioritize relevant vulnerabilities for investigation."
								: "All tracked threats have been addressed or are under investigation."}
						</p>
					</div>

					<button
						className="priority-action"
						type="button"
						onClick={() => onNavigate?.("tracker")}>
						Review intelligence
						<ArrowRight size={16} />
					</button>
				</section>

				{/* Intelligence feed */}
				<section className="dashboard-panel intelligence-panel">
					<div className="panel-heading">
						<div>
							<div>
								<h3>Latest Intelligence</h3>
								<p>
									{filteredIntelligence.length !== intelligence.length
										? `${filteredIntelligence.length} of ${intelligence.length} threats`
										: `${intelligence.length} recent threats`}
								</p>

								{hasActiveFilters && (
									<button className="text-action" onClick={clearFilters}>
										Clear filters
									</button>
								)}
							</div>
						</div>

						<button
							className="text-action"
							type="button"
							onClick={() => onNavigate?.("catalog")}>
							View catalog
							<ArrowUpRight size={16} />
						</button>
					</div>

					<div className="intelligence-list">
						{filteredIntelligence.length > 0 ? (
							filteredIntelligence.map((item) => (
								<article className="intelligence-item" key={item.id}>
									<div className="intelligence-indicator">
										<ShieldAlert size={19} />
									</div>

									<div className="intelligence-details">
										<h4
											className="intelligence-title"
											onClick={() => setSelectedIntelligence(item)}
											role="button"
											tabIndex={0}
											onKeyDown={(event) => {
												if (event.key === "Enter" || event.key === " ") {
													event.preventDefault();
													setSelectedIntelligence(item);
												}
											}}
											aria-label={`View ${item.title}`}>
											{item.title}
										</h4>
										<p>{item.description}</p>

										<div className="intelligence-meta">
											<span>{item.id}</span>
											<span>{item.source}</span>
											<span>
												<Clock3 size={12} />
												{item.time}
											</span>
										</div>
									</div>

									<span
										className={`severity-badge ${severityClass[item.severity]}`}>
										{item.severity}
									</span>

									<button
										className="item-action"
										aria-label={`View ${item.id}`}
										type="button"
										onClick={(event) => {
											event.stopPropagation();
											setSelectedIntelligence(item);
										}}>
										<ExternalLink size={16} />
									</button>
								</article>
							))
						) : (
							<div className="empty-intelligence">
								<Search size={28} />
								<strong>No threats found</strong>
								<span>
									{hasActiveFilters ? "Try changing your search or filters." : "No intelligence data available."}
								</span>
								{hasActiveFilters && (
									<button className="secondary-button" onClick={clearFilters}>
										Clear filters
									</button>
								)}
							</div>
						)}
					</div>

					{intelligence.length > 0 && (
						<div className="sample-notice">
							<span />
							Live data sourced from threat intelligence feeds.
						</div>
					)}
				</section>

				<section className="dashboard-charts-grid">
					<ThreatSeverityChart
						selectedSeverity={selectedSeverity}
						onSeveritySelect={setSelectedSeverity}
						data={severityData}
					/>
					<ThreatActivityChart data={activityData} />
					<SourceHealthChart data={sourceHealthData} />
				</section>

				{selectedIntelligence && (
					<IntelligenceDrawer
						item={selectedIntelligence}
						onClose={closeDrawer}
						onNavigate={onNavigate}
					/>
				)}
			</div>
		</main>
	);
}

export default App;