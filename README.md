# Helm Ecommerce Project

[![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?logo=kubernetes&logoColor=white)](https://kubernetes.io/)
[![Helm](https://img.shields.io/badge/Helm-0F1689?logo=helm&logoColor=white)](https://helm.sh/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![Azure AKS](https://img.shields.io/badge/Azure-AKS-0078D4?logo=microsoftazure&logoColor=white)](https://azure.microsoft.com/products/kubernetes-service/)

A simple three-tier ecommerce application deployed on Kubernetes using Helm. The project demonstrates containerization, Kubernetes services and deployments, NGINX Ingress routing, persistent application configuration, and Helm release management.

## Architecture

```text
Internet
   |
   v
NGINX Ingress
   |                         |
   | /                       | /api
   v                         v
Frontend (NGINX)       Backend (Node.js)
                             |
                             v
                      MongoDB (ecommerce)
```

| Component | Technology | Kubernetes Service | Port |
|---|---|---|---|
| Frontend | NGINX and HTML/JavaScript | `frontend` | 80 |
| Backend | Node.js, Express and Mongoose | `backend` | 5000 |
| Database | MongoDB | `mongo` | 27017 |
| Traffic routing | NGINX Ingress Controller | `ecommerce-ingress` | 80/443 |

## Features

- Deploy frontend, backend and MongoDB from one Helm chart
- Route `/` to the ecommerce UI
- Route `/api` to the backend API
- Configure container images with `values.yaml`
- Upgrade, inspect and roll back Helm releases
- Run locally on Docker Desktop or remotely on Azure Kubernetes Service

## Project Structure

```text
.
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── Dockerfile
│   └── index.html
├── helm/
│   ├── Chart.yaml
│   ├── values.yaml
│   └── templates/
│       ├── backend.yaml
│       ├── frontend.yaml
│       ├── ingress.yaml
│       └── mongo.yaml
├── commands.txt
└── README.md
```

## Prerequisites

Install and configure the following:

- [Docker](https://docs.docker.com/get-docker/)
- [kubectl](https://kubernetes.io/docs/tasks/tools/)
- [Helm](https://helm.sh/docs/intro/install/)
- A Kubernetes cluster
- Azure CLI, for Azure AKS deployment
- Access to a container registry

Verify the tools:

```bash
docker --version
kubectl version --client
helm version
az version
```

## Run Locally with Kubernetes

This project requires a Kubernetes cluster with an NGINX Ingress Controller.

### 1. Start a local cluster

For Docker Desktop Kubernetes:

```bash
kubectl config use-context docker-desktop
```

For a local cluster created with kind:

```bash
kind create cluster --name ecommerce
kubectl config use-context kind-ecommerce
```

### 2. Install the NGINX Ingress Controller

```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/cloud/deploy.yaml
kubectl get pods -n ingress-nginx
```

Wait until the Ingress Controller pod is running before continuing.

### 3. Update the container images

Edit `helm/values.yaml`:

```yaml
backend:
  image: <registry>/backend:<tag>

frontend:
  image: <registry>/frontend:<tag>

mongo:
  image: mongo:6
```

### 4. Deploy the application

```bash
helm lint ./helm
helm install ecommerce ./helm
```

Check the resources:

```bash
kubectl get deployments,pods,services
kubectl get ingress
```

Open the application through the Ingress address:

- Frontend: `http://<INGRESS_ADDRESS>/`
- Backend API: `http://<INGRESS_ADDRESS>/api/products`

## Deploy to Azure AKS

Replace the example resource names with values unique to your Azure account.

```bash
# Create Azure resources
az group create --name ecommerce-rg --location eastus
az acr create --name <unique-acr-name> --resource-group ecommerce-rg --sku Basic
az aks create \
  --resource-group ecommerce-rg \
  --name ecommerce-aks \
  --node-count 2 \
  --attach-acr <unique-acr-name> \
  --generate-ssh-keys

# Connect to the cluster
az aks get-credentials --resource-group ecommerce-rg --name ecommerce-aks
kubectl get nodes
```

### Build and push the images

```bash
docker build -t backend:<tag> ./backend
docker build -t frontend:<tag> ./frontend

az acr login --name <unique-acr-name>

docker tag backend:<tag> <unique-acr-name>.azurecr.io/backend:<tag>
docker tag frontend:<tag> <unique-acr-name>.azurecr.io/frontend:<tag>

docker push <unique-acr-name>.azurecr.io/backend:<tag>
docker push <unique-acr-name>.azurecr.io/frontend:<tag>
```

Set the image values in `helm/values.yaml`, install the Ingress Controller, and deploy:

```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/cloud/deploy.yaml
helm install ecommerce ./helm
```

Get the public Ingress address:

```bash
kubectl get service -n ingress-nginx
```

Use the external IP printed under `EXTERNAL-IP`.

## Helm Operations

Render the Kubernetes manifests without installing the chart:

```bash
helm template ecommerce ./helm
```

Validate the chart:

```bash
helm lint ./helm
```

List and inspect releases:

```bash
helm list
helm status ecommerce
helm history ecommerce
```

Upgrade after changing the chart or values:

```bash
helm upgrade ecommerce ./helm
```

Roll back to a specific revision:

```bash
helm rollback ecommerce 1
```

Uninstall the application:

```bash
helm uninstall ecommerce
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api` | Checks the backend and API |
| `GET` | `/api/products` | Lists all products |
| `POST` | `/api/products` | Creates a product |

Example request:

```bash
curl -X POST http://<INGRESS_ADDRESS>/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","price":75000}'
```

Example response:

```json
{
  "_id": "64f...",
  "name": "Laptop",
  "price": 75000
}
```

## Configuration

The default chart values are in [`helm/values.yaml`](./helm/values.yaml).

| Value | Default | Description |
|---|---|---|
| `backend.image` | Azure ACR backend image | Backend container image |
| `frontend.image` | Azure ACR frontend image | Frontend container image |
| `mongo.image` | `mongo:6` | MongoDB container image |

Pass values at installation time:

```bash
helm upgrade --install ecommerce ./helm \
  --set backend.image=<registry>/backend:<tag> \
  --set frontend.image=<registry>/frontend:<tag>
```

## Troubleshooting

Check workloads and events:

```bash
kubectl get pods
kubectl get events --sort-by=.lastTimestamp
kubectl describe pod <pod-name>
kubectl logs <pod-name>
```

Check Ingress resources and controller logs:

```bash
kubectl get ingress
kubectl get pods -n ingress-nginx
kubectl logs -n ingress-nginx deployment/ingress-nginx-controller
```

Check whether services resolve inside the cluster:

```bash
kubectl get service backend frontend mongo
kubectl exec -it deployment/backend -- sh
```

Common issues:

- **Pods remain in `ImagePullBackOff`:** verify the registry name, image tag and cluster registry permissions.
- **Ingress has no external IP:** wait for the cloud load balancer or confirm the Ingress Controller is running.
- **Backend cannot connect to MongoDB:** verify the `mongo` service and wait for MongoDB to start.
- **Frontend opens but API calls fail:** confirm `/api` is routed to the backend service on port `5000`.

## Helm Interview Questions and Answers

### 1. What is Helm?

Helm is the Kubernetes package manager. It packages related Kubernetes resources into a reusable chart that can be installed, upgraded, rolled back or removed as a Helm release.

### 2. What is the difference between a Helm chart and a release?

A chart is the reusable package that contains templates and default configuration. A release is an installed instance of that chart in a Kubernetes cluster. The same chart can create multiple releases with different names and values.

### 3. What are `Chart.yaml` and `values.yaml` used for?

`Chart.yaml` defines chart metadata such as the name, API version and chart version. `values.yaml` contains default configuration values used by the templates.

### 4. What is a Helm template?

A template is a Kubernetes manifest containing Helm expressions. Helm combines the chart templates with values and renders a complete Kubernetes manifest during installation or upgrade.

### 5. What happens during `helm install`?

Helm merges the chart values, renders the templates, validates and submits the generated resources to Kubernetes, stores release metadata, and creates the initial release revision.

### 6. How do you upgrade a Helm release?

```bash
helm upgrade ecommerce ./helm
```

Use `--install` to upgrade an existing release or install it if it does not exist:

```bash
helm upgrade --install ecommerce ./helm
```

### 7. How does Helm rollback work?

Helm stores Kubernetes manifest and value information for each successful release revision. To restore a previous revision:

```bash
helm rollback ecommerce 1
```

Rollback creates a new revision containing the previous configuration.

### 8. How do you use different values for each environment?

Create environment-specific value files, such as `values-dev.yaml`, `values-prod.yaml`, and pass the appropriate file:

```bash
helm upgrade --install ecommerce ./helm -f values-prod.yaml
```

Values supplied through `-f` or `--set` override values in `values.yaml`.

### 9. What is the difference between `helm upgrade` and `helm rollback`?

`helm upgrade` applies a new chart or value version and creates a new revision. `helm rollback` restores the configuration of an earlier revision and creates another revision.

### 10. What is a Helm repository?

A Helm repository is a server or storage location that hosts packaged charts and an `index.yaml` file. Common examples include GitHub Pages, chart museum servers and cloud object storage.

### 11. What is the difference between a Helm chart version and an application image version?

The chart version represents changes to the chart package or templates. The application image version represents a build of the application running in a container. They are independent and should be managed separately.

### 12. How do you troubleshoot a failed Helm deployment?

```bash
helm status ecommerce
helm history ecommerce
kubectl get pods
kubectl get events --sort-by=.lastTimestamp
kubectl describe pod <pod-name>
kubectl logs <pod-name>
```

Also verify image pull permissions, namespace configuration, resource requirements, values and Ingress settings.

### 13. What is a Helm hook?

A Helm hook is a resource with a special annotation that tells Helm to run it at a specific release lifecycle event, such as before installation or after upgrading. Database migrations and backup jobs are common use cases.

### 14. How does this project expose frontend and backend traffic?

The NGINX Ingress routes `/` to the frontend Service on port `80` and `/api` to the backend Service on port `5000`. The Services connect to their corresponding application Pods.

### 15. How is MongoDB connected in this project?

The backend reads the `MONGO_URI` environment variable. It is set to `mongodb://mongo:27017/ecommerce`, where `mongo` is the Kubernetes Service name and `27017` is its MongoDB port.

### 16. How can secrets be managed securely in Helm?

Do not place plaintext passwords or tokens in Git. Use Kubernetes Secrets, an external secret manager, or a Secrets operator. Configure Helm values with secret references or integrate the chart with tools such as External Secrets Operator or Azure Key Vault.

### 17. Why is a PVC important for MongoDB?

MongoDB should use a PersistentVolumeClaim when it needs durable data. The current sample chart uses a MongoDB Deployment without a persistent volume, so restarting or replacing the Pod can lose data. A production setup should use a StatefulSet and persistent storage.

### 18. How would you improve this chart for production?

- Use a fixed image-tag strategy or digest
- Add resource requests and limits
- Configure liveness and readiness probes
- Separate environment values
- Add a MongoDB StatefulSet and PVC
- Use Secrets for sensitive configuration
- Configure Pod disruption budgets and replicas
- Add Helm tests and chart schema validation
- Use namespaces and RBAC

### 19. What is a Helm release revision?

A revision is a snapshot of a release after an install, upgrade or rollback. It allows Helm to track changes and roll back to a known previous state.

### 20. What are common Helm commands?

| Command | Purpose |
|---|---|
| `helm create` | Create a chart |
| `helm lint` | Check chart syntax and structure |
| `helm template` | Render templates locally |
| `helm install` | Install a chart |
| `helm upgrade` | Upgrade a release |
| `helm rollback` | Restore a previous revision |
| `helm history` | List release revisions |
| `helm status` | Display release status |
| `helm uninstall` | Remove a release |

## Cleanup

Remove the Helm release:

```bash
helm uninstall ecommerce
```

For an AKS deployment, optionally delete the resource group:

```bash
az group delete --name ecommerce-rg --yes --no-wait
```
