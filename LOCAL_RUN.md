# Running Hello Map Locally

This guide explains how to run the application on your own computer. The Docker route is the simplest because it supplies MongoDB, the API, and Nginx together. The manual route is useful when editing the Angular or Express code with live reload.

## Prerequisites

Choose one of these setups:

- **Docker route:** Docker Desktop running on Windows, macOS, or Linux.
- **Manual route:** Node.js 20 or newer, npm, and MongoDB 7 or newer (local installation or MongoDB Atlas).

On Windows, use `npm.cmd` instead of `npm` if PowerShell reports that scripts are disabled.

## Option 1: Run the complete stack with Docker

1. Start Docker Desktop and wait until its status says it is running.
2. Open PowerShell in the project directory:

   ```powershell
   cd D:\workshop\agendaOrchetrator\codex\fairApp
   ```

3. Build the application images and start all services:

   ```powershell
   docker compose up --build
   ```

   The first run downloads the Node.js, Nginx, and MongoDB images, then installs the JavaScript dependencies. It can take several minutes.

4. When the terminal shows that the API is listening, open [http://localhost:8080](http://localhost:8080).
5. Enter a name, choose **Continue**, and allow browser location access when prompted.

`Ctrl+C` stops the foreground containers. To stop them later from another terminal, run:

```powershell
docker compose down
```

Profiles remain in the named `mongo-data` Docker volume after `down`. To also remove that local data, run `docker compose down -v`.

### What Docker starts

| Service | Purpose | Exposed port |
| --- | --- | --- |
| `web` | Nginx serves the Angular build and reverse-proxies `/api` requests | `8080` on your computer |
| `api` | Express API that saves name profiles | Internal only (`3000`) |
| `mongo` | MongoDB data store | Internal only (`27017`) |

Nginx sends browser API requests such as `/api/profiles` to the `api` container. MongoDB is intentionally not exposed to the host computer.

## Option 2: Run in development mode without Docker

Use two PowerShell terminals. This starts the Angular dev server with automatic browser refresh and the Express server with automatic restart.

### 1. Start MongoDB

Start a local MongoDB service, or create a free MongoDB Atlas deployment. Copy the connection string if using Atlas.

### 2. Configure and start the API

In the first terminal:

```powershell
cd D:\workshop\agendaOrchetrator\codex\fairApp\server
Copy-Item .env.example .env
```

Open `server/.env`. Leave the default if MongoDB runs on your computer:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/hello-map
```

For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string. Do not commit `.env`, as it can contain credentials.

Install and run the API:

```powershell
npm.cmd install
npm.cmd run dev
```

The API health check should be available at [http://localhost:3000/api/health](http://localhost:3000/api/health).

### 3. Start the Angular application

In the second terminal:

```powershell
cd D:\workshop\agendaOrchetrator\codex\fairApp\client
npm.cmd install
npm.cmd start
```

Open [http://localhost:4200](http://localhost:4200). The Angular development server uses `client/proxy.conf.json` to forward `/api` to the API at port 3000.

## Edit in VS Code

From the project folder, run:

```powershell
code .
```

If `code` is not recognized, open Visual Studio Code, select **File → Open Folder**, then select `D:\workshop\agendaOrchetrator\codex\fairApp`. Install the recommended extensions when VS Code offers them. Use the **Debug API** launch configuration to debug the Express server.

## Location notes

Modern browsers permit location requests on `localhost`, so the development and Docker URLs above work without HTTPS. Click **Allow** when the browser asks for location access. If permission was blocked, use the browser's site settings to re-enable it, then choose **Refresh location** in the app.

The browser location is shown on the map only; the API does not receive or store latitude or longitude.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| `docker` is not recognized | Install and start Docker Desktop, then reopen PowerShell. |
| Port 8080, 4200, or 3000 is in use | Stop the process using the port or change the host port in `docker-compose.yml`. |
| API cannot connect to MongoDB | Confirm MongoDB is running and that `MONGODB_URI` in `server/.env` is correct. |
| Map is blank | Check internet access; map tiles are loaded from OpenStreetMap. |
| Location is denied | Allow location for `localhost` in browser site settings, then refresh location. |
| PowerShell blocks npm | Run `npm.cmd install` and `npm.cmd start` rather than the PowerShell npm script. |
