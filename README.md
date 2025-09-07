# SOW Generator - AnythingLLM to Google Workspace Integration

AI-powered Statement of Work generator that integrates with AnythingLLM and automatically creates Google Docs/Sheets.

## Features

- 🤖 AI-powered SOW generation using AnythingLLM
- 📄 Automatic Google Docs creation
- 📊 Google Sheets integration
- 🌐 Web interface for easy use
- 🔌 REST API for automation
- 🎯 @agent integration ready

## Quick Start

1. Clone the repository
2. Install dependencies: `npm install`
3. Configure environment variables (see .env.example)
4. Start the server: `node server.js`
5. Access web interface: `http://localhost:3002`

## API Endpoints

- `POST /generate-sow` - Generate SOW and optionally push to Google Workspace
- `GET /health` - Health check
- `GET /test` - Test AnythingLLM connection

## Environment Variables

- `ANYTHINGLLM_BASE_URL` - Your AnythingLLM instance URL
- `ANYTHINGLLM_API_KEY` - AnythingLLM API key
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
- `GOOGLE_PROJECT_ID` - Google Cloud project ID
- `PORT` - Server port (default: 3002)

Built with ❤️ for automated business document generation.
# sowgenpreplexed
# sowgenpreplexed
