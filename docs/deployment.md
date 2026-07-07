# Production Deployment Guide

We support running the workspace on Docker container instances.

## Render / Heroku / AWS Setup

1. Spin up a Managed MongoDB database (e.g. MongoDB Atlas).
2. Deploy the Express Server container using the `server/Dockerfile` template. Provide the environment parameters.
3. Deploy the Client Nginx container using the `client/Dockerfile` template.
