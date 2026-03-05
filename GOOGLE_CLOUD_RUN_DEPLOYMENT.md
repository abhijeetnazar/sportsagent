# Google Cloud Run Deployment Guide

This guide walks through deploying each SportsAgent service to Google Cloud Run and wiring them together.

---

## Prerequisites

- **Google Cloud account** with billing enabled
- **Google Cloud SDK** (`gcloud`) installed — [Install guide](https://cloud.google.com/sdk/docs/install)
- **Docker** installed locally (for building images)
- **Google API Key** for Gemini — get one at [Google AI Studio](https://makersuite.google.com/app/apikey)

---

## GCloud Setup & Authentication

### First-Time Setup

Install the SDK, then initialize:

```bash
gcloud init
```

This walks you through login, project selection, and default region interactively.

### Authenticate Your Account

```bash
# Login with your Google account (opens browser)
gcloud auth login

# Verify who you're logged in as
gcloud auth list
```

### Create or Use a Named Configuration (Profile)

Configurations let you switch between different accounts/projects easily:

```bash
# Create a new config profile (e.g., for this project)
gcloud config configurations create sportsagent

# Set the account for this profile
gcloud config set account your-email@gmail.com

# Set the project
gcloud config set project YOUR_PROJECT_ID

# Set default region (Cloud Run region)
gcloud config set run/region us-central1
```

Switch between profiles:

```bash
# List all profiles
gcloud config configurations list

# Switch to a profile
gcloud config configurations activate sportsagent

# Check active config
gcloud config list
```

### Set Your Project

If you already have a project:

```bash
gcloud config set project YOUR_PROJECT_ID
```

Or create a new one:

```bash
# Create a new project
gcloud projects create sportsagent-prod --name="SportsAgent"

# Set it as active
gcloud config set project sportsagent-prod

# Enable billing (required for Cloud Run)
# Go to: https://console.cloud.google.com/billing
# Link the project to a billing account
```

### Authenticate Docker for Artifact Registry

```bash
gcloud auth configure-docker us-central1-docker.pkg.dev
```

### Verify Everything

```bash
echo "Account:  $(gcloud config get-value account)"
echo "Project:  $(gcloud config get-value project)"
echo "Region:   $(gcloud config get-value run/region)"
```

---

## Overview

We deploy 4 services to Cloud Run (Open WebUI is optional and runs separately):

| Service | Source | Port | Description |
|---------|--------|------|-------------|
| **backend** | `agent/` | 8000 | Python/FastAPI — AI agent with sports tools |
| **frontend** | `frontend/` | 3000 | Next.js — Dashboard with widgets |
| **chatbot** | `chatbot-ui/` | 3000 | Next.js — Full-screen chat UI |
| **openai-adapter** | `agent/` (Dockerfile.adapter) | 8001 | Python — OpenAI-compatible API wrapper |

**Deployment order matters** because services reference each other:

```
1. backend          (no dependencies)
2. openai-adapter   (needs backend URL)
3. frontend         (needs backend URL)
4. chatbot          (needs backend URL)
```

---

## Step 1: Enable Required APIs

```bash
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com
```

## Step 2: Create an Artifact Registry Repository

```bash
gcloud artifacts repositories create sportsagent \
  --repository-format=docker \
  --location=us-central1 \
  --description="SportsAgent container images"
```

> Docker authentication for Artifact Registry was already configured in the [GCloud Setup](#authenticate-docker-for-artifact-registry) section above.

---

## Step 3: Deploy the Backend

### Build and Push

```bash
cd agent

docker build -t us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/backend:latest .

docker push us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/backend:latest
```

### Deploy to Cloud Run

```bash
gcloud run deploy sportsagent-backend \
  --image us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/backend:latest \
  --region us-central1 \
  --platform managed \
  --port 8000 \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 3 \
  --timeout 300 \
  --allow-unauthenticated \
  --set-env-vars "GOOGLE_API_KEY=your-google-api-key-here,THESPORTSDB_API_KEY=3"
```

Note the service URL from the output (e.g., `https://sportsagent-backend-xxxxx-uc.a.run.app`). You will need this for the next services.

```bash
# Save the backend URL for later use
BACKEND_URL=$(gcloud run services describe sportsagent-backend \
  --region us-central1 --format='value(status.url)')
echo "Backend URL: $BACKEND_URL"
```

---

## Step 4: Deploy the OpenAI Adapter

### Build and Push

```bash
cd agent

docker build -f Dockerfile.adapter \
  -t us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/openai-adapter:latest .

docker push us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/openai-adapter:latest
```

### Deploy to Cloud Run

Replace `BACKEND_URL` with the actual backend URL from Step 3:

```bash
gcloud run deploy sportsagent-adapter \
  --image us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/openai-adapter:latest \
  --region us-central1 \
  --platform managed \
  --port 8001 \
  --memory 256Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 2 \
  --timeout 120 \
  --allow-unauthenticated \
  --set-env-vars "ADK_BACKEND_URL=$BACKEND_URL,ADAPTER_PORT=8001"
```

```bash
ADAPTER_URL=$(gcloud run services describe sportsagent-adapter \
  --region us-central1 --format='value(status.url)')
echo "Adapter URL: $ADAPTER_URL"
```

---

## Step 5: Deploy the Frontend Dashboard

### Build and Push

```bash
cd frontend

docker build -t us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/frontend:latest .

docker push us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/frontend:latest
```

### Deploy to Cloud Run

Replace `BACKEND_URL` with the actual backend URL from Step 3:

```bash
gcloud run deploy sportsagent-frontend \
  --image us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/frontend:latest \
  --region us-central1 \
  --platform managed \
  --port 3000 \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 3 \
  --timeout 60 \
  --allow-unauthenticated \
  --set-env-vars "BACKEND_URL=$BACKEND_URL,NEXT_PUBLIC_COPILOT_RUNTIME_URL=/api/copilotkit"
```

```bash
FRONTEND_URL=$(gcloud run services describe sportsagent-frontend \
  --region us-central1 --format='value(status.url)')
echo "Frontend URL: $FRONTEND_URL"
```

---

## Step 6: Deploy the Chatbot UI

### Build and Push

```bash
cd chatbot-ui

docker build -t us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/chatbot:latest .

docker push us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/chatbot:latest
```

### Deploy to Cloud Run

```bash
gcloud run deploy sportsagent-chatbot \
  --image us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/chatbot:latest \
  --region us-central1 \
  --platform managed \
  --port 3000 \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 2 \
  --timeout 60 \
  --allow-unauthenticated \
  --set-env-vars "BACKEND_URL=$BACKEND_URL,NEXT_PUBLIC_COPILOT_RUNTIME_URL=/api/copilotkit"
```

```bash
CHATBOT_URL=$(gcloud run services describe sportsagent-chatbot \
  --region us-central1 --format='value(status.url)')
echo "Chatbot URL: $CHATBOT_URL"
```

---

## Step 7: Deploy Open WebUI (Optional)

Open WebUI can be deployed to Cloud Run pointing at the adapter:

```bash
gcloud run deploy sportsagent-webui \
  --image ghcr.io/open-webui/open-webui:main \
  --region us-central1 \
  --platform managed \
  --port 8080 \
  --memory 1Gi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 1 \
  --timeout 60 \
  --allow-unauthenticated \
  --set-env-vars "OPENAI_API_BASE_URL=$ADAPTER_URL/v1,OPENAI_API_KEY=dummy-key-not-used"
```

> **Note:** Open WebUI on Cloud Run uses ephemeral storage. User accounts and chat history are lost when the instance scales down. For persistent storage, use Cloud SQL or mount a persistent volume.

---

## Deployment Summary

After all services are deployed, print all URLs:

```bash
echo "=== SportsAgent Cloud Run URLs ==="
echo "Backend:    $BACKEND_URL"
echo "Frontend:   $FRONTEND_URL"
echo "Chatbot:    $CHATBOT_URL"
echo "Adapter:    $ADAPTER_URL"
echo "Open WebUI: $(gcloud run services describe sportsagent-webui --region us-central1 --format='value(status.url)' 2>/dev/null || echo 'Not deployed')"
```

---

## Quick Deploy Script

Save this as `deploy.sh` and run it to deploy everything in sequence:

```bash
#!/bin/bash
set -e

gcloud config set project "ea-moonshot"
PROJECT_ID=$(gcloud config get-value project)
REGION="us-central1"
REGISTRY="$REGION-docker.pkg.dev/$PROJECT_ID/sportsagent"

if [ -z "$GOOGLE_API_KEY" ]; then
  echo "Error: Set GOOGLE_API_KEY environment variable first"
  echo "  export GOOGLE_API_KEY=your-key-here"
  exit 1
fi

echo "==> Building and deploying to project: $PROJECT_ID"

# Backend
echo "==> Deploying backend..."
docker build -t $REGISTRY/backend:latest ./agent
docker push $REGISTRY/backend:latest
gcloud run deploy sportsagent-backend \
  --image $REGISTRY/backend:latest \
  --region $REGION --platform managed --port 8000 \
  --memory 512Mi --cpu 1 --timeout 300 \
  --allow-unauthenticated \
  --set-env-vars "GOOGLE_API_KEY=$GOOGLE_API_KEY,THESPORTSDB_API_KEY=3"

BACKEND_URL=$(gcloud run services describe sportsagent-backend \
  --region $REGION --format='value(status.url)')
echo "Backend: $BACKEND_URL"

# OpenAI Adapter
echo "==> Deploying adapter..."
docker build -f ./agent/Dockerfile.adapter -t $REGISTRY/openai-adapter:latest ./agent
docker push $REGISTRY/openai-adapter:latest
gcloud run deploy sportsagent-adapter \
  --image $REGISTRY/openai-adapter:latest \
  --region $REGION --platform managed --port 8001 \
  --memory 256Mi --cpu 1 --timeout 120 \
  --allow-unauthenticated \
  --set-env-vars "ADK_BACKEND_URL=$BACKEND_URL,ADAPTER_PORT=8001"

# Frontend
echo "==> Deploying frontend..."
docker build -t $REGISTRY/frontend:latest ./frontend
docker push $REGISTRY/frontend:latest
gcloud run deploy sportsagent-frontend \
  --image $REGISTRY/frontend:latest \
  --region $REGION --platform managed --port 3000 \
  --memory 512Mi --cpu 1 --timeout 60 \
  --allow-unauthenticated \
  --set-env-vars "BACKEND_URL=$BACKEND_URL,NEXT_PUBLIC_COPILOT_RUNTIME_URL=/api/copilotkit"

FRONTEND_URL=$(gcloud run services describe sportsagent-frontend \
  --region $REGION --format='value(status.url)')

# Chatbot
echo "==> Deploying chatbot..."
docker build -t $REGISTRY/chatbot:latest ./chatbot-ui
docker push $REGISTRY/chatbot:latest
gcloud run deploy sportsagent-chatbot \
  --image $REGISTRY/chatbot:latest \
  --region $REGION --platform managed --port 3000 \
  --memory 512Mi --cpu 1 --timeout 60 \
  --allow-unauthenticated \
  --set-env-vars "BACKEND_URL=$BACKEND_URL,NEXT_PUBLIC_COPILOT_RUNTIME_URL=/api/copilotkit"

CHATBOT_URL=$(gcloud run services describe sportsagent-chatbot \
  --region $REGION --format='value(status.url)')

echo ""
echo "=== Deployment Complete ==="
echo "Frontend:  $FRONTEND_URL"
echo "Chatbot:   $CHATBOT_URL"
echo "Backend:   $BACKEND_URL"
```

Usage:
```bash
export GOOGLE_API_KEY=your-key-here
chmod +x deploy.sh
./deploy.sh
```

---

## How Services Reference Each Other

In Docker Compose, services use internal DNS names (`backend`, `openai-adapter`). On Cloud Run, each service gets a public HTTPS URL. The key difference:

| Variable | Docker Compose | Cloud Run |
|----------|---------------|-----------|
| `BACKEND_URL` | `http://backend:8000` | `https://sportsagent-backend-xxxxx-uc.a.run.app` |
| `ADK_BACKEND_URL` | `http://backend:8000` | `https://sportsagent-backend-xxxxx-uc.a.run.app` |
| `OPENAI_API_BASE_URL` | `http://openai-adapter:8001/v1` | `https://sportsagent-adapter-xxxxx-uc.a.run.app/v1` |
| `NEXT_PUBLIC_COPILOT_RUNTIME_URL` | `/api/copilotkit` | `/api/copilotkit` (unchanged) |

The frontend and chatbot call their own `/api/copilotkit` route, which internally connects to the backend URL. This means `NEXT_PUBLIC_COPILOT_RUNTIME_URL` stays as `/api/copilotkit` regardless of environment.

---

## Updating a Service

To update a single service after code changes:

```bash
# Example: update only the backend
cd agent
docker build -t us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/backend:latest .
docker push us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/backend:latest

gcloud run deploy sportsagent-backend \
  --image us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/backend:latest \
  --region us-central1
```

Or use `gcloud run deploy` with `--source` for Cloud Build:

```bash
cd agent
gcloud run deploy sportsagent-backend \
  --source . \
  --region us-central1 \
  --port 8000 \
  --allow-unauthenticated \
  --set-env-vars "GOOGLE_API_KEY=$GOOGLE_API_KEY,THESPORTSDB_API_KEY=3"
```

---

## Managing Secrets

Instead of passing `GOOGLE_API_KEY` as a plain environment variable, use Secret Manager:

```bash
# Create the secret
echo -n "your-google-api-key" | gcloud secrets create google-api-key --data-file=-

# Grant Cloud Run access
gcloud secrets add-iam-policy-binding google-api-key \
  --member="serviceAccount:YOUR_PROJECT_NUMBER-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

# Deploy with secret reference
gcloud run deploy sportsagent-backend \
  --image us-central1-docker.pkg.dev/YOUR_PROJECT_ID/sportsagent/backend:latest \
  --region us-central1 \
  --set-secrets "GOOGLE_API_KEY=google-api-key:latest" \
  --set-env-vars "THESPORTSDB_API_KEY=3"
```

---

## Cost Optimization

- **`--min-instances 0`**: Services scale to zero when idle (no cost when not in use)
- **`--max-instances`**: Caps concurrent instances to control spend
- **Memory**: Backend needs 512Mi for Gemini calls; adapter needs only 256Mi
- **Free tier**: Cloud Run offers 2 million requests/month free
- **TheSportsDB**: Free tier (key `3`) — no cost, ~30 requests/minute limit
- **ESPN RSS**: Free, no API key needed, no rate limits

---

## Cleanup

To delete all deployed services:

```bash
gcloud run services delete sportsagent-backend --region us-central1 --quiet
gcloud run services delete sportsagent-frontend --region us-central1 --quiet
gcloud run services delete sportsagent-chatbot --region us-central1 --quiet
gcloud run services delete sportsagent-adapter --region us-central1 --quiet
gcloud run services delete sportsagent-webui --region us-central1 --quiet

# Delete container images
gcloud artifacts repositories delete sportsagent --location us-central1 --quiet
```

---

## Troubleshooting

### Cold Start Latency
Cloud Run scales to zero. First request after idle may take 5-10 seconds. Set `--min-instances 1` on the backend to keep it warm (increases cost).

### Backend Timeout
Gemini API calls + TheSportsDB queries can take time. The backend has `--timeout 300` (5 minutes). If you see 504 errors, check backend logs:
```bash
gcloud run services logs read sportsagent-backend --region us-central1 --limit 50
```

### CORS Issues
If the frontend can't reach the backend, check that `--allow-unauthenticated` is set on the backend service and that `BACKEND_URL` is correct.

### Checking Logs
```bash
# Live logs
gcloud run services logs tail sportsagent-backend --region us-central1

# Recent logs
gcloud run services logs read sportsagent-frontend --region us-central1 --limit 100
```
