# REST API Documentation

All routes prefix with `/api`.

## Auth Services
- `POST /auth/register` - Create new account.
- `POST /auth/login` - Login and receive tokens.
- `POST /auth/refresh` - Refresh expired token values.
- `POST /auth/verify-email` - Confirm verification token.

## Mock Assessment
- `POST /interviews` - Initialize new Gemini AI interview.
- `GET /interviews` - Fetch assessment history lists.
- `POST /interviews/:id/submit` - Evaluate answer body.
- `POST /interviews/:id/complete` - Finalize report.
