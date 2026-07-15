# Fair App — Hello Map (MEAN)

A deliberately minimal MEAN application. A visitor enters their name, grants browser location access, and sees their current position on a map. The name becomes a persisted user profile.

After location is granted, the map is the Fair Dashboard. Its Explore view lists rides and shops; visitors can like shop items and create a QR check-in or demo in-app ride checkout. Ride receipts and likes are saved to the profile.

## Stack

- Angular client
- Node.js, Express, and Mongoose API
- MongoDB
- Nginx reverse proxy for local container runs

## Run locally with Docker (recommended)

1. Install Docker Desktop.
2. From this folder run `docker compose up --build`.
3. Open [http://localhost:8080](http://localhost:8080).

Nginx serves the Angular app and proxies `/api/*` to the API container. MongoDB is available only inside the Docker network.

To stop the stack, run `docker compose down`. Add `-v` if you also want to remove saved profiles.

For the full step-by-step guide, including non-Docker development and troubleshooting, see [LOCAL_RUN.md](LOCAL_RUN.md).

For detailed MongoDB setup with Docker, a local installation, or MongoDB Atlas,
see [DATABASE.md](DATABASE.md).

## Run without Docker

You need Node.js 20+ and a MongoDB instance.

```powershell
cd server
copy .env.example .env
npm install
npm run dev
```

In another terminal:

```powershell
cd client
npm install
npm start
```

Open `http://localhost:4200`. For this mode, set `MONGODB_URI` in `server/.env` to your MongoDB connection string. Angular proxies API calls to `http://localhost:3000` during development.

## Open in VS Code

### Clone from GitHub

To get a fresh local copy of the project, run:

```powershell
git clone https://github.com/ncq-bus/fair-app.git
cd fair-app
code .
```

The final command opens the cloned folder in Visual Studio Code. If the `code`
command is not available, open VS Code, choose **File → Open Folder**, and
select the cloned `fair-app` folder.

### Open an existing local copy

```powershell
code .
```

If the `code` command is unavailable, open VS Code, choose **File → Open Folder**, and select this `fairApp` folder. Recommended workspace settings and extensions are included in `.vscode/`.

## Project layout

```
client/       Angular interface and Nginx reverse-proxy configuration
server/       Express API and Mongo profile model
.vscode/      editor recommendations and debug launch configuration
```

## API

`POST /api/profiles` creates or updates a profile by name.

```json
{ "name": "Ada" }
```

`GET /api/health` returns API status.

`GET /api/explore` returns the available rides and shops.

`PUT /api/profiles/:name/likes` toggles a shop item in a profile. `POST /api/profiles/:name/rides/:rideId/purchases` creates a ride receipt using `qr` or `direct` as the payment method. The checkout is a demo flow: it does not process a real payment or store payment credentials.

## Location and privacy

Location is requested only after the user completes the name step. It is used in the browser to show the map and is not sent to or stored by the API. The map uses OpenStreetMap tiles and Leaflet.

## Documentation log

### 2026-07-15

- Created the initial minimal MEAN application.
- Added name/profile onboarding and browser location map.
- Added Docker Compose, Nginx reverse proxy, and VS Code setup files.
- Established this log: future prompts will be recorded here as requested.
- Added Leaflet typing and an in-map vector location marker so the browser bundle does not depend on external marker image assets.
- Checked API syntax and JSON configuration. Full Angular and Docker validation could not run here because Docker is not installed and dependency installation exceeded the command window.
- Added `LOCAL_RUN.md` with detailed Docker, manual-development, VS Code, location-permission, and troubleshooting instructions.
