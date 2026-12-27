Security Policy

Reporting a Vulnerability

We take the security of the B.Tech CSE Study Portal seriously. If you discover a security vulnerability, please do not open a public GitHub issue.

Instead, please report it privately using one of the following methods:

GitHub Private Vulnerability Reporting (Recommended):

Go to the Security tab of this repository.

Click Advisories → Report a vulnerability.

Email / Contact:

Reach out to the repository maintainer via GitHub (@rohan-kakde).

Please include a clear description of the issue, steps to reproduce, and any potential impact. We will review and respond as quickly as possible.

Environment Variables & Secrets

Never commit API keys (such as GEMINI_API_KEY) or .env files to this repository.

All AI requests are securely proxied through the Vercel serverless function (api/ai.js).
