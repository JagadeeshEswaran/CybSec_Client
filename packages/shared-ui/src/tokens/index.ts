// Design tokens for ThreatView (CybSec-UI)
// These are CSS custom properties that can be injected at runtime

export interface ThreatViewTokens {
	colors: {
		// Primary brand colors
		primary: string;
		primaryHover: string;
		primaryForeground: string;

		// Semantic colors
		success: string;
		warning: string;
		danger: string;
		info: string;

		// Severity colors
		critical: string;
		high: string;
		medium: string;
		low: string;

		// Background colors
		background: string;
		backgroundSecondary: string;
		backgroundTertiary: string;
		border: string;
		surface: string;

		// Text colors
		textPrimary: string;
		textSecondary: string;
		textMuted: string;
		textInverted: string;
	};

	dimensions: {
		borderRadius: string;
		borderRadiusSmall: string;
		borderRadiusMedium: string;
		borderRadiusLarge: string;
		panelWidth: string;
		sidebarWidth: string;
	};

	spacing: {
		xxs: string;
		xs: string;
		sm: string;
		md: string;
		lg: string;
		xl: string;
		xxl: string;
	};

	typography: {
		fontFamily: string;
		fontSizeXs: string;
		fontSizeSm: string;
		fontSizeBase: string;
		fontSizeLg: string;
		fontSizeXl: string;
		fontSize2Xl: string;
		fontSize3Xl: string;
		lineHeight: number;
		lineHeightTight: number;
		lineHeightRelaxed: number;
		fontWeightRegular: number;
		fontWeightMedium: number;
		fontWeightBold: number;
	};

	elevation: {
		shadowSm: string;
		shadowMd: string;
		shadowLg: string;
		shadowXl: string;
	};

	animation: {
		durationFast: string;
		durationNormal: string;
		durationSlow: string;
		easing: string;
	};
}

// Default dark theme tokens (matches current UI)
export const THEME_TOKENS: ThreatViewTokens = {
	colors: {
		primary: "hsl(220, 85%, 45%)",
		primaryHover: "hsl(220, 85%, 50%)",
		primaryForeground: "hsl(0, 0%, 100%)",

		success: "hsl(140, 60%, 45%)",
		warning: "hsl(45, 100%, 50%)",
		danger: "hsl(0, 80%, 55%)",
		info: "hsl(200, 100%, 50%)",

		critical: "hsl(0, 85%, 55%)",
		high: "hsl(15, 100%, 55%)",
		medium: "hsl(45, 100%, 50%)",
		low: "hsl(120, 30%, 50%)",

		background: "hsl(220, 20%, 15%)",
		backgroundSecondary: "hsl(220, 20%, 18%)",
		backgroundTertiary: "hsl(220, 20%, 22%)",
		border: "hsl(220, 20%, 30%)",
		surface: "hsl(220, 20%, 22%)",

		textPrimary: "hsl(0, 0%, 100%)",
		textSecondary: "hsl(0, 0%, 70%)",
		textMuted: "hsl(0, 0%, 50%)",
		textInverted: "hsl(0, 0%, 100%)",
	},

	dimensions: {
		borderRadius: "8px",
		borderRadiusSmall: "4px",
		borderRadiusMedium: "8px",
		borderRadiusLarge: "12px",
		panelWidth: "400px",
		sidebarWidth: "280px",
	},

	spacing: {
		xxs: "0.25rem",
		xs: "0.5rem",
		sm: "0.75rem",
		md: "1rem",
		lg: "1.5rem",
		xl: "2rem",
		xxl: "3rem",
	},

	typography: {
		fontFamily: "var(--font-family-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif)",
		fontSizeXs: "0.75rem",
		fontSizeSm: "0.875rem",
		fontSizeBase: "1rem",
		fontSizeLg: "1.125rem",
		fontSizeXl: "1.25rem",
		fontSize2Xl: "1.5rem",
		fontSize3Xl: "1.875rem",
		lineHeight: 1.5,
		lineHeightTight: 1.25,
		lineHeightRelaxed: 1.75,
		fontWeightRegular: 400,
		fontWeightMedium: 500,
		fontWeightBold: 600,
	},

	elevation: {
		shadowSm: "0 1px 2px 0 rgba(0, 0, 0, 0.1)",
		shadowMd: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
		shadowLg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
		shadowXl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -4px rgba(0, 0, 0, 0.05)",
	},

	animation: {
		durationFast: "150ms",
		durationNormal: "250ms",
		durationSlow: "350ms",
		easing: "cubic-bezier(0.4, 0, 0.2, 1)",
	},
};

// Utility to apply tokens to root element
export function applyTokens(tokens: Partial<ThreatViewTokens> = {}): void {
	const root = document.documentElement;
	const merged = { ...THEME_TOKENS, ...tokens };

	// Apply colors
	Object.entries(merged.colors).forEach(([key, value]) => {
		root.style.setProperty(`--color-${key}`, String(value));
	});

	// Apply dimensions
	Object.entries(merged.dimensions).forEach(([key, value]) => {
		root.style.setProperty(`--size-${key}`, String(value));
	});

	// Apply spacing
	Object.entries(merged.spacing).forEach(([key, value]) => {
		root.style.setProperty(`--spacing-${key}`, String(value));
	});

	// Apply typography
	Object.entries(merged.typography).forEach(([key, value]) => {
		root.style.setProperty(`--typo-${key}`, String(value));
	});

	// Apply elevation
	Object.entries(merged.elevation).forEach(([key, value]) => {
		root.style.setProperty(`--elevation-${key}`, String(value));
	});

	// Apply animation
	Object.entries(merged.animation).forEach(([key, value]) => {
		root.style.setProperty(`--anim-${key}`, String(value));
	});
}