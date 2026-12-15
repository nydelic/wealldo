export interface SmtpEnvInput {
	host?: string;
	port?: string;
	user?: string;
	pass?: string;
	from?: string;
}

export interface ResolvedSmtpConfig {
	transportOptions: {
		host: string;
		port: number;
		secure: boolean;
		auth?: {
			user: string;
			pass: string;
		};
	};
	fromAddress: string;
}

function resolveFromAddress(from?: string, user?: string): string {
	const trimmedFrom = from?.trim();
	if (trimmedFrom) {
		return trimmedFrom.includes('<') && trimmedFrom.includes('>')
			? trimmedFrom
			: `"Wealldo" <${trimmedFrom}>`;
	}

	const trimmedUser = user?.trim();
	if (trimmedUser && trimmedUser.includes('@')) {
		return `"Wealldo" <${trimmedUser}>`;
	}

	return '"Wealldo" <noreply@wealldo.local>';
}

/**
 * Resolves Nodemailer transport settings and a safe `From` header from SMTP env vars.
 */
export function resolveSmtpConfig(input: SmtpEnvInput): ResolvedSmtpConfig {
	const parsedPort = Number(input.port) || 1025;
	const secure = parsedPort === 465;

	return {
		transportOptions: {
			host: input.host || 'localhost',
			port: parsedPort,
			secure,
			...(input.user && input.pass
				? {
						auth: {
							user: input.user,
							pass: input.pass
						}
					}
				: {})
		},
		fromAddress: resolveFromAddress(input.from, input.user)
	};
}
