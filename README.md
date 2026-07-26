# Airbyte Infrastructure Dashboard

A comprehensive dashboard for visualizing Airbyte sync infrastructure timelines with complete Kubernetes resource tracking.

## Features

### For Every Airbyte Sync, Track:

**Airbyte Metadata**
- Sync ID
- Job ID
- Attempt ID

**Kubernetes Resources**
- Source pod
- Destination pod
- Orchestrator pod

**Resource Usage**
- CPU requested vs used
- Memory requested vs peak
- Network bytes
- Storage usage

**Node Details**
- Node name
- Availability zone
- Instance type
- Node capacity

**Runtime Timeline**
- Pending time
- Image pull duration
- Running time
- Completion time

**Network Metrics**
- Network bytes transferred
- Connection retries
- Network latency

**Cost Estimation**
- CPU seconds consumed
- Memory GB-hours
- Estimated cloud cost

## Architecture

```
Airbyte Sync
     ↓
Backend Collector (FastAPI)
     ├── Airbyte API → Get sync metadata
     ├── Kubernetes API → Get pod info
     └── Metrics API → Get resource usage
     ↓
PostgreSQL Database
     ↓
Frontend Dashboard (React)
     └── Timeline Visualization
```

## Quick Start

### 1. Backend Setup

```bash
cd backend
pip install -r requirements.txt
python main.py
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start
```

### 3. Access Dashboard

Open http://localhost:3000 to view the infrastructure timeline dashboard.

## Dashboard Views

### 1. Sync List View
- All recent syncs with status
- Quick metrics overview
- Filter by connection/status

### 2. Sync Timeline View
- Complete infrastructure timeline
- Pod lifecycle visualization
- Resource usage charts
- Cost breakdown

### 3. Comparison View
- Compare syncs over time
- Identify performance trends
- Detect anomalies

## Configuration

Create `backend/.env`:

```env
AIRBYTE_API_URL=http://localhost:8000/api/v1
KUBERNETES_CONFIG=~/.kube/config
DATABASE_URL=postgresql://user:pass@localhost:5432/airbyte_infra
```

## Development

```bash
# Start backend
cd backend && python main.py

# Start frontend (new terminal)
cd frontend && npm start

# Run in Docker
docker-compose up
```
