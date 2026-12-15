/**
 * Validates and normalizes an optional configured public base URL, falling back
 * to the request origin when unset or invalid.
 */
export function normalizeBaseUrl(configuredUrl: string, fallbackOrigin: string): string {
	const trimmed = configuredUrl.trim();
	if (trimmed.length > 0) {
		try {
			const parsed = new URL(trimmed);
			if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
				const cleanPath = parsed.pathname.replace(/\/+$/, '');
				return `${parsed.origin}${cleanPath}`;
			}
		} catch {
			// Fall back to request origin when configured URL is invalid.
		}
	}

	return fallbackOrigin.trim().replace(/\/+$/, '');
}

/**
 * Splits a multi-line or `\n`-delimited address string into trimmed non-empty lines.
 */
export function parseAddressLines(raw: string): string[] {
	return raw
		.split(/\\n|\r?\n/)
		.map((line) => line.trim())
		.filter((line) => line.length > 0);
}

/**
 * Returns `true` when any operator imprint field is configured.
 */
export function hasImprintConfig(config: {
	entity: string;
	address: string;
	email: string;
}): boolean {
	return (
		config.entity.trim().length > 0 ||
		parseAddressLines(config.address).length > 0 ||
		config.email.trim().length > 0
	);
}
