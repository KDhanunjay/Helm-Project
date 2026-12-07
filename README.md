🚀 HELM PROJECT – KUBERNETES PACKAGE MANAGEMENT

<p align="center">
<img src="https://img.shields.io/badge/Kubernetes-Helm-blue?logo=kubernetes&logoColor=white" />
<img src="https://img.shields.io/badge/DevOps-Project-orange" />
<img src="https://img.shields.io/badge/GitOps-ArgoCD-green?logo=argo" />
</p>

🔥 1. INTRODUCTION

Helm is a Package Manager for Kubernetes.

Just like we use package managers in Linux, we use Helm to install and manage applications in Kubernetes.

Platform	Package Manager
Ubuntu	APT
CentOS / RHEL	YUM / DNF
Kubernetes	HELM
🎯 Main Purposes of Helm

1. Install Third-Party Applications

Jenkins
SonarQube
Prometheus
Grafana
Argo CD
Nginx

2. Package Our Own Applications

Helm allows us to package Kubernetes manifests into reusable Helm Charts.

📦 2. WHY DO WE NEED HELM?

To run applications in Kubernetes, we use different Kubernetes resources.

Resource	Purpose
Pod	Runs application containers
ReplicaSet	Maintains the required number of Pods
Deployment	Manages application deployments
StatefulSet	Manages stateful applications
DaemonSet	Runs Pods on selected nodes
Service	Exposes applications
HPA	Automatically scales Pods
Ingress	Manages HTTP/HTTPS traffic
RBAC	Manages access permissions
ConfigMap	Stores configuration
Secret	Stores sensitive information
PV / PVC	Manages persistent storage
💡 Without Helm: We maintain multiple Kubernetes YAML files manually.

💡 With Helm: We package Kubernetes manifests into reusable Charts.

⚙️ 3. HELM ARCHITECTURE AND TERMINOLOGY
Term	Description
Helm	Kubernetes Package Manager
Chart	Collection of files to deploy an application
Release	Installed instance of a Helm Chart
Repository	Location where Helm Charts are stored
values.yaml	Contains configurable values
Templates	Contains Kubernetes YAML templates
Revision	Version of an installed release
🛠️ 4. HELM INSTALLATION AND BASIC COMMANDS
4.1 Check Helm Version
bash
helm version


Description: Displays the installed Helm version.

4.2 Create a Helm Chart
bash
helm create myhelm


Description: Creates a new Helm Chart named myhelm.

4.3 Helm Chart Directory Structure
text
myhelm/
│
├── Chart.yaml
├── values.yaml
├── charts/
├── templates/
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── ingress.yaml
│   ├── hpa.yaml
│   └── _helpers.tpl
│
└── .helmignore

Important Files
File	Purpose
Chart.yaml	Chart metadata and version
values.yaml	Default configuration values
templates/	Kubernetes manifest templates
charts/	Chart dependencies
.helmignore	Files excluded during packaging
_helpers.tpl	Reusable template definitions
🚀 5. HELM INSTALLATION COMMANDS
Install a Helm Chart
bash
helm install myrelease .


Description: Installs the Helm Chart from the current directory.

List Helm Releases
bash
helm ls


Description: Lists installed releases in the current namespace.

bash
helm ls -A


Description: Lists releases across all namespaces.

Check Release Status
bash
helm status myrelease

Uninstall a Release
bash
helm uninstall myrelease

🔄 6. HELM UPGRADE AND ROLLBACK
Upgrade an Existing Release
bash
helm upgrade myrelease .

Check Release History
bash
helm history myrelease

Rollback to Previous Revision
bash
helm rollback myrelease 1


REAL-TIME SCENARIO:

Revision	Application Version
Revision 1	Version 1
Revision 2	Version 2
Revision 3	Version 3

If Version 3 has deployment issues, execute:

bash
helm rollback myrelease 2

✅ Result: Helm restores the configuration from revision 2 and creates a new revision.
📁 7. HELM CHART PACKAGING
Package a Helm Chart
bash
helm package flm/


Description: Creates a versioned .tgz archive.

Example:

text
flm-0.1.0.tgz

Generate Repository Index
bash
helm repo index .


Description: Generates an index.yaml file containing repository metadata.

🌐 8. HELM REPOSITORY MANAGEMENT
Add a Repository
bash
helm repo add myrepo https://devops0014.github.io/helm-demo12/

List Repositories
bash
helm repo list

Update Repositories
bash
helm repo update

Search Charts
bash
helm search repo myrepo

Install a Chart from Repository
bash
helm install v1 myrepo/mustafa


Command breakdown:

v1 → Release name
myrepo → Repository name
mustafa → Chart name
🏗️ 9. HELM WITH MULTIPLE ENVIRONMENTS

In real-time projects, we use the same Helm Chart for DEV, QA and PROD environments.

Project Structure
text
myapp/
│
├── Chart.yaml
├── values.yaml
├── values-dev.yaml
├── values-qa.yaml
├── values-prod.yaml
│
└── templates/
    ├── deployment.yaml
    ├── service.yaml
    └── ingress.yaml

Deploy to DEV
bash
helm install myapp . -f values-dev.yaml -n dev --create-namespace

Deploy to QA
bash
helm install myapp . -f values-qa.yaml -n qa --create-namespace

Deploy to PROD
bash
helm install myapp . -f values-prod.yaml -n prod --create-namespace

🎯 Key Advantage: One Helm Chart can be reused across multiple environments by changing configuration values.
🔗 10. HELM + ARGO CD IN PRODUCTION
Production Deployment Workflow
Developer pushes code to GitHub.
Jenkins builds the Docker image.
Docker image is pushed to Amazon ECR.
Image tag is updated in the GitOps repository.
Argo CD detects Git changes.
Argo CD renders Helm templates.
Argo CD synchronizes Kubernetes resources.
Kubernetes runs the application.
Tool	Responsibility
Jenkins	CI Pipeline
Docker	Containerization
Amazon ECR	Container Image Registry
Helm	Application Packaging
GitHub	Source Code and Configuration
Argo CD	GitOps Continuous Delivery
Kubernetes	Runs Applications
📚 11. IMPORTANT HELM COMMANDS – QUICK REFERENCE
Command	Description
helm version	Check Helm version
helm create myhelm	Create a chart
helm lint .	Validate a chart
helm install myrelease .	Install a chart
helm ls -A	List all releases
helm upgrade myrelease .	Upgrade release
helm history myrelease	View history
helm rollback myrelease 1	Rollback
helm uninstall myrelease	Uninstall release
helm package flm/	Package chart
helm repo add	Add repository
helm repo update	Update repositories
helm search repo myrepo	Search charts
helm template myrelease .	Render templates
🎯 12. HELM INTERVIEW QUESTIONS
What is Helm and why do we use it?
What is a Helm Chart?
What is a Helm Release?
Difference between Chart.yaml and values.yaml?
What happens internally during helm install?
How do you upgrade a Helm release?
How do you roll back a failed deployment?
How do you manage DEV, QA and PROD values?
Difference between Helm and Kustomize?
How does Argo CD work with Helm?
How do you troubleshoot failed Helm deployments?
⭐ 13. CONCLUSION

Helm simplifies Kubernetes application management by packaging Kubernetes manifests into reusable Charts.

Key Benefits
Reusable Kubernetes configurations.
Easy application installation.
Simplified upgrades and rollbacks.
Environment-specific configurations.
Version management.
Integration with CI/CD pipelines.
Integration with Argo CD.
TECHNOLOGIES

Kubernetes | Helm | Docker | Git | Jenkins | Argo CD

<p align="center">
<b>🚀 HELM – PACKAGE, DEPLOY AND MANAGE KUBERNETES APPLICATIONS</b>
</p>

<p align="center">
<i>Project Documentation by Dhanunjay</i>
</p>
