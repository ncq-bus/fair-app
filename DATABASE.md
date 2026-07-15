# Database Setup

Fair App stores profile names in MongoDB. The API reads its database connection
from `MONGODB_URI` in `server/.env`; it does not put credentials in browser
code or source control.

Choose one setup:

- **Docker Compose:** quickest full local stack; MongoDB is started for you.
- **Local MongoDB Community:** run MongoDB on your own computer while developing.
- **MongoDB Atlas:** use a managed cloud database. This is the usual choice for
  a deployed API.

## 1. Docker Compose database

No additional database configuration is required for the Docker setup:

```powershell
docker compose up --build
```

The `mongo` container uses a named `mongo-data` volume and the API connects to
it internally with:

```text
mongodb://mongo:27017/hello-map
```

MongoDB is deliberately not exposed to your host computer. To remove the local
database data as well as the containers, stop the stack with:

```powershell
docker compose down -v
```

Do not use `-v` if you want to keep saved profiles.

## 2. Local MongoDB Community Edition

### Install and start MongoDB on Windows

1. Download the **MongoDB Community Server** MSI from the
   [MongoDB Download Center](https://www.mongodb.com/try/download/community).
2. Run the installer and choose **Complete**.
3. At the service step, keep **Install MongoD as a Service** selected. The
   default service name is `MongoDB`; it starts automatically after installation.
4. Install [MongoDB Shell (`mongosh`)](https://www.mongodb.com/try/download/shell)
   if you want to inspect the database from a terminal. It is a separate
   download from the server installer.

Check the Windows service and open a shell:

```powershell
Get-Service MongoDB
mongosh
```

If the service is stopped, start it from an Administrator PowerShell:

```powershell
Start-Service MongoDB
```

MongoDB listens on `127.0.0.1:27017` by default. Keep it bound to localhost for
development; do not make a local database reachable from the public internet.

### Connect Fair App to local MongoDB

Create the API environment file from the example:

```powershell
cd server
Copy-Item .env.example .env
```

Ensure `server/.env` contains:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/hello-map
```

Start the API:

```powershell
npm.cmd install
npm.cmd run dev
```

MongoDB creates the `hello-map` database when the app first writes a profile.
Test the connection by opening `http://localhost:3000/api/health`, then submit a
name in the app. To inspect the data:

```powershell
mongosh "mongodb://localhost:27017/hello-map"
show collections
db.profiles.find()
```

## 3. MongoDB Atlas (cloud)

Atlas hosts MongoDB for you. The Atlas account user who signs in to the web
console is different from a **database user** used by the application.

### Create a deployment

1. Sign in or create an account at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a project, then create a database deployment. For learning and small
   test workloads, choose an available free option; pick the cloud provider and
   region closest to your API for production.
3. Wait for the deployment status to become available.

### Configure connection security

Before an application can connect, configure both items below in Atlas:

1. **Network Access:** add the public IP address of the computer running the
   API for local development. For a deployed API, add its outbound IP address
   or CIDR range. Avoid `0.0.0.0/0` except for short-lived development testing;
   it allows any internet address to attempt a connection.
2. **Database Access:** create a database user with a long generated password.
   For this application, grant the minimum practical role: `readWrite` on the
   `hello-map` database. Store the credentials in a password manager.

### Copy and configure the connection string

In Atlas, open the deployment, select **Connect**, choose **Drivers**, then
copy the `mongodb+srv://` connection string. Replace the username, password,
and database name. For example:

```env
MONGODB_URI=mongodb+srv://fair_app:<URL_ENCODED_PASSWORD>@cluster0.example.mongodb.net/hello-map?retryWrites=true&w=majority
```

Put the real value in `server/.env`, not in `.env.example`, source code, an
issue, or a chat message. The repository's `.gitignore` excludes `.env`.

If the password contains characters such as `@`, `:`, `/`, `?`, `#`, `[`, or
`%`, percent-encode it before putting it in the URI. For example, `pa@ss` must
be written as `pa%40ss`.

Restart the API after changing the environment file:

```powershell
cd server
npm.cmd run dev
```

If the API starts and `GET /api/health` returns `{"status":"ok"}`, the API
process is running. Submit a name in the app, then use Atlas **Browse
Collections** to confirm the `hello-map.profiles` collection was created.

## Deploying the API with Atlas

Set `MONGODB_URI` as a secret/environment variable in the hosting provider's
dashboard or secret manager. Do not bake it into a Docker image or commit it.
Add the hosting provider's documented outbound IP range to Atlas Network Access,
or use private networking for production where the provider and Atlas support
it. Use a separate database user and database for production rather than
reusing development credentials.

## Troubleshooting

| Problem | Likely cause and fix |
| --- | --- |
| `Could not connect to MongoDB` locally | Confirm the `MongoDB` service is running and `MONGODB_URI` uses `localhost:27017`. |
| Atlas connection timeout | Add the API machine's current public IP address to Atlas Network Access. Re-check it after changing networks. |
| Atlas authentication failed | Verify the database username/password and URL-encode special characters in the password. |
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB is not running locally, or the port is different from the connection string. |
| Docker API cannot reach MongoDB | Use `mongodb://mongo:27017/hello-map` inside Docker Compose, not `localhost`. |
| Data disappeared after Docker cleanup | `docker compose down -v` removes the `mongo-data` volume. Restore from a backup or recreate test data. |

## Official references

- [Install MongoDB Community Edition on Windows](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/)
- [Connect an application to Atlas](https://www.mongodb.com/docs/atlas/driver-connection/)
- [Atlas connection troubleshooting](https://www.mongodb.com/docs/atlas/troubleshoot-connection/)
