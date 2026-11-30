import type {
	ProfessionalRole,
	DeploymentEnvironment,
	SecurityInterest,
	SecurityPriority,
} from "./profile.types";

export const PROFILE_ROLE_OPTIONS: {
	"value": ProfessionalRole;
	"label": string;
	"description": string;
}[] = [
	{
		value: "developer",
		label: "Developer",
		description: "Writes application code across multiple stacks",
	},
	{
		value: "qa-analyst",
		label: "QA Analyst",
		description: "Tests applications and infrastructure for vulnerabilities",
	},
	{
		value: "network-engineer",
		label: "Network Engineer",
		description: "Designs, configures, and maintains network infrastructure",
	},
	{
		value: "infosec-professional",
		label: "InfoSec Professional",
		description: "General security operations and risk management",
	},
	{
		value: "soc-analyst",
		label: "SOC Analyst",
		description: "Monitors and responds to security alerts and incidents",
	},
	{
		value: "security-architect",
		label: "Security Architect",
		description: "Designs secure systems and defines security controls",
	},
	{
		value: "ciso",
		label: "CISO",
		description: "Executive-level security strategy and governance",
	},
	{
		value: "other",
		label: "Other",
		description: "Security role not listed above",
	},
];

export const ENVIRONMENT_OPTIONS: {
	"value": DeploymentEnvironment;
	"label": string;
	"description": string;
}[] = [
	{
		value: "cloud",
		label: "Cloud (AWS/Azure/GCP)",
		description: "Primary deployment targets cloud platforms",
	},
	{
		value: "on-premises",
		label: "On-Premises",
		description: "Runs on local datacenter infrastructure",
	},
	{
		value: "hybrid",
		label: "Hybrid",
		description: "Mix of cloud and on-premises workloads",
	},
	{
		value: "network-infrastructure",
		label: "Network Infrastructure",
		description: "Focus on routers, switches, firewalls, and network devices",
	},
	{
		value: "other",
		label: "Other",
		description: "Different deployment model",
	},
];

export const INTEREST_OPTIONS: {
	"value": SecurityInterest;
	"label": string;
	"description": string;
}[] = [
	{
		value: "vulnerability-management",
		label: "Vulnerability Management",
		description: "Discover, prioritize, and remediate vulnerabilities",
	},
	{
		value: "threat-intelligence",
		label: "Threat Intelligence",
		description: "Track and understand adversary TTPs and campaign data",
	},
	{
		value: "malware",
		label: "Malware",
		description: "Analyze and respond to malicious software",
	},
	{
		value: "ransomware",
		label: "Ransomware",
		description: "Prevent, detect, and recover from ransomware attacks",
	},
	{
		value: "phishing",
		label: "Phishing",
		description: "Identify and respond to social engineering attacks",
	},
	{
		value: "data-breaches",
		label: "Data Breaches",
		description: "Protect sensitive data and understand breach impact",
	},
	{
		value: "application-security",
		label: "Application Security",
		description: "Secure the software development lifecycle",
	},
	{
		value: "network-security",
		label: "Network Security",
		description: "Harden and monitor network segments",
	},
	{
		value: "identity-security",
		label: "Identity Security",
		description: "Manage access control, SSO, and privilege escalation",
	},
	{
		value: "cloud-security",
		label: "Cloud Security",
		description: "Secure cloud workloads and configurations",
	},
	{
		value: "other",
		label: "Other",
		description: "Security domain not listed",
	},
];

export const PRIORITY_OPTIONS: {
	"value": SecurityPriority;
	"label": string;
	"description": string;
}[] = [
	{
		value: "application-security",
		label: "Application Security",
		description: "Focus on web/API/application vulnerabilities",
	},
	{
		value: "endpoint-security",
		label: "Endpoint Security",
		description: "Focus on device-level threats and protection",
	},
	{
		value: "network-security",
		label: "Network Security",
		description: "Focus on perimeter, segmentation, and traffic anomalies",
	},
	{
		value: "identity-access-management",
		label: "Identity & Access",
		description: "Focus on authentication, authorization, and credential security",
	},
	{
		value: "data-protection",
		label: "Data Protection",
		description: "Focus on exfiltration, DLP, and encryption at rest/in transit",
	},
	{
		value: "infrastructure-security",
		label: "Infrastructure Security",
		description: "Focus on OS, containers, and host hardening",
	},
	{
		value: "compliance",
		label: "Compliance",
		description: "Focus on standards like ISO 27001, SOC, PCI-DSS",
	},
	{
		value: "other",
		label: "Other",
		description: "Different priority area",
	},
];
