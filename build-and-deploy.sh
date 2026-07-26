#!/bin/bash
set -e

echo "Building Docker images..."

# Build backend
echo "Building backend image..."
docker build -t airbyte-dashboard-backend:latest ./backend

# Build frontend
echo "Building frontend image..."
docker build -t airbyte-dashboard-frontend:latest ./frontend

echo "✓ Docker images built successfully"

# Optional: Tag and push to registry
# echo "Pushing to registry..."
# docker tag airbyte-dashboard-backend:latest your-registry/airbyte-dashboard-backend:latest
# docker tag airbyte-dashboard-frontend:latest your-registry/airbyte-dashboard-frontend:latest
# docker push your-registry/airbyte-dashboard-backend:latest
# docker push your-registry/airbyte-dashboard-frontend:latest

echo ""
echo "To deploy to Kubernetes:"
echo "  kubectl apply -k k8s/"
echo ""
echo "To access the dashboard:"
echo "  kubectl port-forward -n airbyte-dashboard svc/airbyte-dashboard-frontend 8080:80"
echo "  Open http://localhost:8080"
