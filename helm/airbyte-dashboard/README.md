# Airbyte Dashboard Helm Chart

Helm chart for deploying Airbyte Infrastructure Observability Dashboard on Kubernetes.

## Prerequisites

- Kubernetes 1.20+
- Helm 3.0+
- Docker images built and available:
  - `airbyte-dashboard-backend:latest`
  - `airbyte-dashboard-frontend:latest`

## Installation

### Quick Install

```bash
# Install with default values
helm install airbyte-dashboard ./helm/airbyte-dashboard

# Install in a specific namespace
helm install airbyte-dashboard ./helm/airbyte-dashboard --create-namespace
```

### Customized Install

1. **Edit values.yaml** or create a custom values file:

```yaml
# custom-values.yaml
airbyte:
  apiUrl: "http://your-airbyte-service.namespace:8001/api/v1"

backend:
  replicaCount: 3

frontend:
  service:
    type: LoadBalancer
```

2. **Install with custom values**:

```bash
helm install airbyte-dashboard ./helm/airbyte-dashboard \
  --values custom-values.yaml
```

### Install with Command-line Overrides

```bash
helm install airbyte-dashboard ./helm/airbyte-dashboard \
  --set airbyte.apiUrl="http://my-airbyte.airbyte:8001/api/v1" \
  --set backend.replicaCount=3 \
  --set frontend.service.type=LoadBalancer
```

## Configuration

### Key Configuration Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `namespace` | Kubernetes namespace | `airbyte-dashboard` |
| `airbyte.apiUrl` | Airbyte API endpoint | `http://airbyte-server-svc.airbyte:8001/api/v1` |
| `backend.replicaCount` | Backend replicas | `2` |
| `backend.image.repository` | Backend image | `airbyte-dashboard-backend` |
| `backend.image.tag` | Backend image tag | `latest` |
| `backend.resources.requests.cpu` | Backend CPU request | `200m` |
| `backend.resources.requests.memory` | Backend memory request | `256Mi` |
| `frontend.replicaCount` | Frontend replicas | `2` |
| `frontend.image.repository` | Frontend image | `airbyte-dashboard-frontend` |
| `frontend.image.tag` | Frontend image tag | `latest` |
| `frontend.service.type` | Frontend service type | `LoadBalancer` |
| `ingress.enabled` | Enable ingress | `false` |
| `ingress.hosts[0].host` | Ingress hostname | `airbyte-dashboard.example.com` |

See `values.yaml` for all available configuration options.

## Upgrading

```bash
# Upgrade with new values
helm upgrade airbyte-dashboard ./helm/airbyte-dashboard \
  --set airbyte.apiUrl="http://new-url:8001/api/v1"

# Upgrade with custom values file
helm upgrade airbyte-dashboard ./helm/airbyte-dashboard \
  --values custom-values.yaml
```

## Uninstallation

```bash
# Uninstall the release
helm uninstall airbyte-dashboard

# Delete the namespace (if needed)
kubectl delete namespace airbyte-dashboard
```

## Access the Dashboard

### Port Forward (Development)

```bash
kubectl port-forward -n airbyte-dashboard \
  svc/airbyte-dashboard-frontend 8080:80
```

Then open: http://localhost:8080

### LoadBalancer (Production)

```bash
# Get external IP
kubectl get svc -n airbyte-dashboard airbyte-dashboard-frontend

# Access via external IP
# http://<EXTERNAL-IP>
```

### Ingress (Production with Domain)

1. Enable ingress in values:

```yaml
ingress:
  enabled: true
  className: nginx
  hosts:
    - host: dashboard.yourdomain.com
      paths:
        - path: /
          pathType: Prefix
  tls:
    - secretName: dashboard-tls
      hosts:
        - dashboard.yourdomain.com
```

2. Install/upgrade:

```bash
helm upgrade --install airbyte-dashboard ./helm/airbyte-dashboard \
  --values values.yaml
```

## Troubleshooting

### View Helm Release

```bash
helm list -n airbyte-dashboard
helm status airbyte-dashboard
```

### Check Resources

```bash
# Pods
kubectl get pods -n airbyte-dashboard

# Services
kubectl get svc -n airbyte-dashboard

# Logs
kubectl logs -n airbyte-dashboard -l app=airbyte-dashboard-backend
kubectl logs -n airbyte-dashboard -l app=airbyte-dashboard-frontend
```

### Debug Helm Template

```bash
# Render templates without installing
helm template airbyte-dashboard ./helm/airbyte-dashboard

# With custom values
helm template airbyte-dashboard ./helm/airbyte-dashboard \
  --values custom-values.yaml
```

## Examples

### Minimal Production Setup

```yaml
# production-values.yaml
airbyte:
  apiUrl: "http://airbyte-airbyte-server-svc.airbyte:8001/api/v1"

backend:
  replicaCount: 3
  resources:
    requests:
      memory: "512Mi"
      cpu: "500m"
    limits:
      memory: "1Gi"
      cpu: "1000m"

frontend:
  replicaCount: 3
  service:
    type: LoadBalancer

ingress:
  enabled: true
  className: nginx
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
  hosts:
    - host: airbyte-dashboard.company.com
      paths:
        - path: /
          pathType: Prefix
  tls:
    - secretName: airbyte-dashboard-tls
      hosts:
        - airbyte-dashboard.company.com
```

Install:
```bash
helm install airbyte-dashboard ./helm/airbyte-dashboard \
  --values production-values.yaml
```
