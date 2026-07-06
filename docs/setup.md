# Workspace Setup Guide

Follow these steps to run the AI Interview Preparation Platform locally.

## Prerequisites
- Node.js v20+
- MongoDB v6+ (or Atlas instance)

## Development Setup

1. **Clone the repo and install components:**
   ```bash
   npm install
   ```

2. **Configure Environmental variables:**
   Copy the `server/.env.example` file to `server/.env` and populate variables, including your `GEMINI_API_KEY`.

3. **Start services concurrently:**
   ```bash
   npm run dev
   ```
   The client will host on `http://localhost:5173` and the server on `http://localhost:5000`.
