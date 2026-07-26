# Kubernetes Deployment Guide

## Prerequisites

- Kubernetes cluster (1.20+)
- kubectl configured
- Docker installed (for building images)
- Airbyte running in the same cluster

## Quick Deploy

### 1. Build Docker Images

```bash
chmod +x build-and-deploy.sh
./build-and-deploy.sh
```

Or manually:

```bash
# Build backend
docker build -t airbyte-dashboard-backend:latest ./backend

# Build frontend
docker build -t airbyte-dashboard-frontend:latest ./frontend
```

### 2. Configure

Edit `k8s/configmap.yaml` and update the Airbyte API URL:

```yaml
data:
  airbyte_api_url: "http://airbyte-server-svc.airbyte:8001/api/v1"
```

### 3. Deploy to Kubernetes

Using Kustomize (recommended):

```bash
kubectl apply -k k8s/
```

Or apply files individually:

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/rbac.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/backend/deployment.yaml
kubectl apply -f k8s/frontend/deployment.yaml
```

### 4. Verify Deployment

```bash
# Check pods
kubectl get pods -n airbyte-dashboard

# Check services
kubectl get svc -n airbyte-dashboard

# View logs
kubectl logs -n airbyte-dashboard -l app=airbyte-dashboard-backend
kubectl logs -n airbyte-dashboard -l app=airbyte-dashboard-frontend
```

## Access the Dashboard

### Option 1: Port Forward (Development)

```bash
kubectl port-forward -n airbyte-dashboard svc/airbyte-dashboard-frontend 8080:80
```

Then open http://localhost:8080

### Option 2: LoadBalancer (Cloud)

If you're on a cloud provider with LoadBalancer support:

```bash
kubectl get svc -n airbyte-dashboard airbyte-dashboard-frontend
```

Get the EXTERNAL-IP and access the dashboard.

### Option 3: Ingress (Production)

1. Install an Ingress controller (e.g., nginx-ingress):

```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.1/deploy/static/provider/cloud/deploy.yaml
```

2. Update `k8s/ingress.yaml` with your domain

3. Uncomment ingress in `k8s/kustomization.yaml`

4. Apply:

```bash
kubectl apply -f k8s/ingress.yaml
```

## Push to Container Registry

For production, push images to a container registry:

### Docker Hub

```bash
docker tag airbyte-dashboard-backend:latest your-dockerhub/airbyte-dashboard-backend:v1.0.0
docker tag airbyte-dashboard-frontend:latest your-dockerhub/airbyte-dashboard-frontend:v1.0.0

docker push your-dockerhub/airbyte-dashboard-backend:v1.0.0
docker push your-dockerhub/airbyte-dashboard-frontend:v1.0.0
```

Update the image references in the deployment files.

### Google Container Registry (GCR)

```bash
docker tag airbyte-dashboard-backend:latest gcr.io/your-project/airbyte-dashboard-backend:v1.0.0
docker tag airbyte-dashboard-frontend:latest gcr.io/your-project/airbyte-dashboard-frontend:v1.0.0

docker push gcr.io/your-project/airbyte-dashboard-backend:v1.0.0
docker push gcr.io/your-project/airbyte-dashboard-frontend:v1.0.0
```

### AWS ECR

```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin your-account.dkr.ecr.us-east-1.amazonaws.com

docker tag airbyte-dashboard-backend:latest your-account.dkr.ecr.us-east-1.amazonaws.com/airbyte-dashboard-backend:v1.0.0
docker tag airbyte-dashboard-frontend:latest your-account.dkr.ecr.us-east-1.amazonaws.com/airbyte-dashboard-frontend:v1.0.0

docker push your-account.dkr.ecr.us-east-1.amazonaws.com/airbyte-dashboard-backend:v1.0.0
docker push your-account.dkr.ecr.us-east-1.amazonaws.com/airbyte-dashboard-frontend:v1.0.0
```

## Scaling

Scale replicas:

```bash
kubectl scale deployment -n airbyte-dashboard airbyte-dashboard-backend --replicas=3
kubectl scale deployment -n airbyte-dashboard airbyte-dashboard-frontend --replicas=3
```

## Troubleshooting

### Pods not starting

```bash
kubectl describe pod -n airbyte-dashboard <pod-name>
kubectl logs -n airbyte-dashboard <pod-name>
```

### Backend can't connect to Airbyte

1. Verify Airbyte is running:
```bash
kubectl get svc -n airbyte
```

2. Update the API URL in configmap:
```bash
kubectl edit configmap -n airbyte-dashboard airbyte-dashboard-config
```

3. Restart backend pods:
```bash
kubectl rollout restart deployment -n airbyte-dashboard airbyte-dashboard-backend
```

### Frontend can't reach backend

Check the service:
```bash
kubectl get svc -n airbyte-dashboard airbyte-dashboard-backend
```

Test from within the cluster:
```bash
kubectl run -it --rm debug --image=curlimages/curl --restart=Never -n airbyte-dashboard -- curl http://airbyte-dashboard-backend:8001
```

## Cleanup

Remove everything:

```bash
kubectl delete -k k8s/
```

Or:

```bash
kubectl delete namespace airbyte-dashboard
```

## Production Considerations

1. **Resource Limits**: Adjust CPU/memory based on load
2. **Persistent Storage**: Add database for historical data
3. **HTTPS**: Configure TLS with cert-manager
4. **Monitoring**: Add Prometheus metrics
5. **Autoscaling**: Configure HPA based on CPU/memory
6. **Security**: Use NetworkPolicies to restrict traffic

## Next Steps

1. Connect to your Airbyte instance
2. Configure Kubernetes metrics collection
3. Set up cost tracking integration
4. Add alerting for infrastructure issues
