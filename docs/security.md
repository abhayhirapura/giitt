# Security Protocols

We implement modern standards to guard user privacy:

- **JWT Expiry rotation**: Access tokens are kept short-lived (15 minutes). Refresh tokens are rotated.
- **Helmet Security headers**: Activated on Express app initialization.
- **Strict Zod validations**: Protect endpoints from malicious input.
- **Hash encryption**: Salting passwords with bcrypt (rounds: 10).
