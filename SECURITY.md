# Security Policy

## Supported Versions

Security updates are provided for the latest release and the `main` branch of `nydelic/wealldo`.

| Version                 | Supported           |
| ----------------------- | ------------------- |
| Latest release / `main` | Yes                 |
| Older releases          | No (please upgrade) |

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues or Discussions.

Instead, report them privately via [GitHub Security Advisories](https://github.com/nydelic/wealldo/security/advisories/new). Please include:

- A clear description of the vulnerability and potential impact
- Steps to reproduce or a minimal proof of concept
- Affected deployment mode (self-hosted Docker, local development, or hosted)

We will acknowledge receipt and work with you on a coordinated fix and release.

## Self-Hosting Security Checklist

When running Wealldo in production:

- Set a strong random `JWT_SECRET` (e.g. `openssl rand -base64 32`)
- Serve the app behind an HTTPS reverse proxy and set `ORIGIN=https://your-domain`
- Use a strong `ADMIN_PASSWORD` if accessing `/admin`, or leave it unset to disable admin login
- Keep your container image up to date with the latest `ghcr.io/nydelic/wealldo` release
