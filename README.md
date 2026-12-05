# Street Cricket Client

Mobile-friendly React and TypeScript client for Street Cricket, a cricket team,
match, and live scoring application. This repository contains the browser UI;
the API is maintained and deployed separately.

## Features

- Create and manage teams and players
- Set up matches and manage innings
- Score matches ball by ball
- Review live match details, commentary, scorecards, and summaries

## Local development

Requirements: Node.js and npm.

```bash
npm ci
npm start
```

The client runs at `http://localhost:3000`. Set `REACT_APP_API_URL` to the API
base URL. The default is `http://localhost:5000/api`, matching the API service's
port. For example, on PowerShell:

```powershell
$env:REACT_APP_API_URL = "http://localhost:5000/api"
npm start
```

## Production build

```bash
npm run build
```

The Render static site is described in `render.yaml`. Configure
`REACT_APP_API_URL` there with the publicly reachable API base URL. The API
server should listen on port `5000` in its own service; the client is a static
site and does not open a server port.

## Repository scope

This client does not contain MongoDB seed, import, or feed scripts. Database
setup and API behavior belong in the API repository.
