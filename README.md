# Helm Ecommerce Project

[![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?logo=kubernetes&logoColor=white)](https://kubernetes.io/)
[![Helm](https://img.shields.io/badge/Helm-0F1689?logo=helm&logoColor=white)](https://helm.sh/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![Azure AKS](https://img.shields.io/badge/Azure-AKS-0078D4?logo=microsoftazure&logoColor=white)](https://azure.microsoft.com/products/kubernetes-service/)

A three-tier ecommerce sample deployed on Kubernetes with Helm. It includes a static shop UI, a Node.js/Express API, MongoDB, and NGINX Ingress routing. This guide covers local Docker Desktop Kubernetes and Azure Kubernetes Service (AKS) deployments.

## Architecture

```text
Internet
   |
   v
NGINX Ingress
   |                         |
   | /                       | /api/*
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
- Use consistent navigation across **Shop**, **API status**, and **Products**
- Route `/` to the frontend and `/api/*` to backend-rendered pages or API responses
- Configure container images with `values.yaml`
- Upgrade, inspect and roll back Helm releases
- Run locally on Docker Desktop Kubernetes or remotely on AKS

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

For a local deployment, install and configure:

- [Docker Desktop](https://docs.docker.com/desktop/) with Kubernetes enabled
- [kubectl](https://kubernetes.io/docs/tasks/tools/)
- [Helm](https://helm.sh/docs/intro/install/)

For AKS deployment, also install [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) and use an Azure subscription with permission to create AKS and ACR resources.

Verify the local tools:

```powershell
docker --version
kubectl version --client
helm version
```

## Run Locally with Docker Desktop Kubernetes

These steps build the images locally, deploy the chart to Docker Desktop Kubernetes, and forward the Ingress Controller to localhost. Run the commands from the repository root in PowerShell.

### 1. Start and select the local cluster

In Docker Desktop, enable Kubernetes and wait until the cluster is running. Then select its context:

```powershell
kubectl config use-context docker-desktop
kubectl get nodes
```

### 2. Build the application images

The frontend and backend have separate Docker build contexts:

```powershell
docker build -t ecommerce-frontend:local ./frontend
docker build -t ecommerce-backend:local ./backend
```

Docker Desktop Kubernetes can use images built by the local Docker engine. The Helm command below overrides the registry image values with these local tags.

### 3. Install the NGINX Ingress Controller

```powershell
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/cloud/deploy.yaml
kubectl wait --namespace ingress-nginx --for=condition=ready pod --selector=app.kubernetes.io/component=controller --timeout=180s
```

### 4. Validate and deploy the Helm release

```powershell
helm lint ./helm
helm template ecommerce ./helm
helm upgrade --install ecommerce ./helm `
  --set backend.image=ecommerce-backend:local `
  --set frontend.image=ecommerce-frontend:local `
  --wait --timeout 5m
```

`--wait` asks Helm to wait for the chart’s resources to become ready. Review the release and Kubernetes resources:

```powershell
kubectl get deployments,pods,services
kubectl get ingress
helm status ecommerce
```

### 5. Open the application locally

Forward local port `8080` to the Ingress Controller. Leave this command running in a separate PowerShell window:

```powershell
kubectl port-forward -n ingress-nginx service/ingress-nginx-controller 8080:80
```

Open **http://localhost:8080**. Use the navigation tabs:

| Tab | Path | Purpose |
|---|---|---|
| **Shop** | `/` | Add products and view the shop |
| **API status** | `/api` | View backend and MongoDB health |
| **Products** | `/api/products` | View the product catalogue |

The backend returns HTML when `/api` or `/api/products` is opened in a browser and JSON to API clients. Request JSON explicitly with `http://localhost:8080/api?format=json` or `http://localhost:8080/api/products?format=json`.

### 6. Verify product creation

Add a product from the Shop page, then confirm it appears under Products. Alternatively, create a product from PowerShell:

```powershell
Invoke-RestMethod -Method Post `
  -Uri http://localhost:8080/api/products `
  -ContentType "application/json" `
  -Body '{"name":"Laptop","price":75000}'
```

Read the product list as JSON:

```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/products?format=json"
```

> **Data note:** MongoDB is deployed without persistent storage in this sample chart. Data may be lost if its Pod is replaced; do not use this database configuration for production data.

## Deploy to Azure AKS

Set the resource names for your Azure account before running these commands. The ACR name must be globally unique and contain only lowercase letters and numbers. These examples use `eastus`; change the location if needed. Run the steps in the same PowerShell session so the variables remain available.

```powershell
$resourceGroup = "ecommerce-rg"
$location = "eastus"
$acrName = "replacewithuniqueacrname"
$aksName = "ecommerce-aks"
$imageTag = "v1"

az group create --name $resourceGroup --location $location
az acr create --name $acrName --resource-group $resourceGroup --sku Basic
az aks create --resource-group $resourceGroup --name $aksName --node-count 2 --attach-acr $acrName --generate-ssh-keys
az aks get-credentials --resource-group $resourceGroup --name $aksName
kubectl get nodes
```

### Build and publish application images

Use a unique version tag for each build instead of `latest`. The following uses the `$acrName` and `$imageTag` variables defined in the previous step.

```powershell
az acr login --name $acrName

$backendImage = "${acrName}.azurecr.io/backend:${imageTag}"
$frontendImage = "${acrName}.azurecr.io/frontend:${imageTag}"
docker build -t $backendImage ./backend
docker build -t $frontendImage ./frontend
docker push $backendImage
docker push $frontendImage
```

### Install Ingress and deploy the release

```powershell
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/cloud/deploy.yaml
kubectl wait --namespace ingress-nginx --for=condition=ready pod --selector=app.kubernetes.io/component=controller --timeout=180s
helm lint ./helm
helm upgrade --install ecommerce ./helm `
  --set "backend.image=$backendImage" `
  --set "frontend.image=$frontendImage" `
  --wait --timeout 10m
```

Wait for the cloud load balancer to assign an external IP:

```powershell
$ingressIp = kubectl get service ingress-nginx-controller -n ingress-nginx -o jsonpath='{.status.loadBalancer.ingress[0].ip}'
$baseUrl = "http://$ingressIp"
Write-Output "Open $baseUrl in your browser"
```

If `$ingressIp` is empty, the cloud load balancer is still provisioning; check with `kubectl get service ingress-nginx-controller -n ingress-nginx --watch`. Open the printed address in a browser. The Shop, API status and Products tabs are available from the homepage.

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

Upgrade the chart while keeping the values already set on the release:

```powershell
helm upgrade ecommerce ./helm --reuse-values
```

After building and pushing the new image version to ACR, supply its tag during the upgrade. Run this in the same PowerShell session as the AKS steps, or set `$acrName` to your registry name first:

```powershell
$imageTag = "v2"
$backendImage = "${acrName}.azurecr.io/backend:${imageTag}"
$frontendImage = "${acrName}.azurecr.io/frontend:${imageTag}"
helm upgrade ecommerce ./helm `
  --reuse-values `
  --set "backend.image=$backendImage" `
  --set "frontend.image=$frontendImage" `
  --wait --timeout 10m
```

Inspect the revision history and roll back if required:

```powershell
helm history ecommerce
helm rollback ecommerce 1
```

Replace `1` with the revision number shown by `helm history ecommerce`.

Uninstall the application:

```powershell
helm uninstall ecommerce
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api` | Browser: backend and database status page; add `?format=json` for JSON |
| `GET` | `/api/products` | Browser: product page; add `?format=json` for JSON |
| `POST` | `/api/products` | Creates a product |

Example request:

```powershell
$baseUrl = "http://localhost:8080"
Invoke-RestMethod -Method Post `
  -Uri "$baseUrl/api/products" `
  -ContentType "application/json" `
  -Body '{"name":"Laptop","price":75000}'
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
| `backend.image` | `dhanunjay2026/backend:v1` | Backend container image |
| `frontend.image` | `dhanunjay2026/frontend:v2` | Frontend container image |
| `mongo.image` | `mongo:6` | MongoDB container image |

Pass values at installation or upgrade time. For a local cluster, the image overrides are shown in the local deployment steps. For AKS, the deployment commands use the registry-qualified image tags created above:

```powershell
helm upgrade --install ecommerce ./helm `
  --set backend.image=dhanunjay2026/backend:v1 `
  --set frontend.image=dhanunjay2026/frontend:v2
```

Replace these example image names with the tags available in your registry.

## Troubleshooting

Check workloads and events:

```powershell
kubectl get deployments,pods
kubectl get events --sort-by=.lastTimestamp
kubectl describe deployment backend
kubectl logs deployment/backend
kubectl logs deployment/mongo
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
