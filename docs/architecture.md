# Systems Architecture

The platform follows a layered clean architecture approach.

- **Presentation Layer**: React, Tailwind CSS, and Context State Provider hooks.
- **Application Layer**: Controller route handlers and Mongoose entity schemas.
- **Infrastructure Services**: Nodemailer client wrapper, Cloudinary SDK engine, and Gemini AI.

```
Client UI (React/Vite) 
  --> Axios HTTP Calls 
  --> Express Router 
  --> Protected Middleware 
  --> Controllers 
  --> Services (Gemini AI, Database)
```
