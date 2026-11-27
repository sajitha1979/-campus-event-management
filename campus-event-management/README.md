# Campus Event Management System

A simple full-stack application for listing, adding and deleting campus events. This project is structured for the Faculty Internship Program DevOps submission.

## Technology stack

- Frontend: React + Vite, served by Nginx
- Backend: Node.js + Express REST API
- Data: In-memory sample data (no database required)
- Containers: Docker
- Registry: GitHub Container Registry (GHCR)
- CI/CD: GitHub Actions
- Hosting: AWS EC2

## Project structure

```text
campus-event-management/
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── backend/
│   ├── Dockerfile
│   ├── server.js
│   └── package.json
├── .github/workflows/ci-cd.yml
├── docker-compose.yml
└── README.md
```

## Run locally without Docker

Requirements: Node.js 20 or later.

Terminal 1:
```bash
cd backend
npm install
npm start
```

Terminal 2:
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The Vite development server does not proxy API requests automatically in this starter; for local development, run the Docker setup below, or add a Vite `/api` proxy to `http://localhost:5000`.

## Run locally with Docker

From the project root:
```bash
docker build -t campus-backend ./backend
docker build -t campus-frontend ./frontend
```

For Compose, first create a local `.env` file:
```env
IMAGE_PREFIX=campus-event-management
IMAGE_TAG=latest
```

The Compose file is designed to pull images for deployment. To build locally instead, use:
```bash
docker build -t campus-event-management/backend:latest ./backend
docker build -t campus-event-management/frontend:latest ./frontend
docker compose up -d
```

Open http://localhost. Test the API at http://localhost/api/health and http://localhost/api/events.

## GitHub Actions and GHCR deployment

The workflow `.github/workflows/ci-cd.yml` runs on every push to `main` and can also be started manually. It:
1. Checks out the repository.
2. Builds the backend and frontend Docker images.
3. Pushes both images to GHCR.
4. Connects to EC2 over SSH.
5. Pulls the new images and restarts the Compose services.

### GitHub repository secrets

In GitHub, open **Repository → Settings → Secrets and variables → Actions → New repository secret**. Add:

| Secret | Value |
|---|---|
| `EC2_HOST` | EC2 public IPv4 address or DNS |
| `EC2_USER` | EC2 login user, commonly `ubuntu` for Ubuntu AMIs or `ec2-user` for Amazon Linux |
| `EC2_SSH_KEY` | Complete private SSH key for the EC2 instance |
| `GHCR_TOKEN` | GitHub Personal Access Token with `read:packages` permission |

The workflow uses the built-in `GITHUB_TOKEN` to publish images. The EC2 machine uses `GHCR_TOKEN` to pull them. Keep the packages private or public consistently with your registry access; do not put tokens or private keys in source files.

### One-time EC2 preparation

1. Launch an Ubuntu EC2 instance.
2. In its security group, allow inbound TCP port **22** from your IP and TCP port **80** from the intended audience. Do not expose backend port 5000 publicly.
3. Connect to EC2 using SSH.
4. Install Docker Engine and the Docker Compose plugin using the official Docker instructions for your EC2 operating system.
5. Create the deployment directory and copy the Compose file from the repository:

```bash
mkdir -p ~/campus-event-management
```

The GitHub Actions workflow copies `docker-compose.yml` to this directory automatically on every deployment. Ensure the EC2 user can run Docker commands. Log out and reconnect if you have just added the user to the Docker group.

6. Create the four GitHub Actions secrets listed above. The GitHub PAT should be able to read packages. The workflow's `GITHUB_TOKEN` needs the repository package write permission, which is declared in the workflow.

### First deployment

Push the project to the `main` branch after the EC2 preparation and secrets are configured. Open the repository's **Actions** tab and select the latest workflow run. Both jobs should succeed. The first run creates the images in GHCR and deploys them to EC2.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| GET | `/api/events` | List all events |
| POST | `/api/events` | Add an event |
| DELETE | `/api/events/:id` | Delete an event |

Example POST body:
```json
{
  "title": "Project Expo",
  "date": "2026-12-20",
  "venue": "Main Auditorium",
  "description": "Student project exhibition"
}
```

## Final verification checklist

- [ ] Frontend loads at `http://EC2_PUBLIC_IP`
- [ ] Backend health responds at `http://EC2_PUBLIC_IP/api/health`
- [ ] Events load from the backend
- [ ] Adding an event works
- [ ] Deleting an event works
- [ ] Both Docker images appear in GHCR
- [ ] GitHub Actions workflow completes successfully
- [ ] Application is reachable through the EC2 public IP or configured domain
- [ ] No passwords, API keys or SSH private keys are committed

## Important notes

- Events are stored in backend memory. They reset when the backend container restarts; this is intentional because the assignment does not require a database.
- The CI/CD workflow copies `docker-compose.yml` to `~/campus-event-management/` on EC2 during deployment.
- This is an educational starter project. Review and test it in your own GitHub and AWS environment before submission.
