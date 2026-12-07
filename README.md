🚀 HELM PROJECT – KUBERNETES PACKAGE MANAGEMENT
📌 1. What is Helm?

Helm is a Package Manager for Kubernetes.

Just as we use package managers in Linux, we use Helm to install and manage applications in Kubernetes.

Operating System / Platform	Package Manager
Ubuntu	APT
CentOS / RHEL	YUM / DNF
Kubernetes	HELM
🎯 Main Purposes of Helm

1. Install Third-Party Applications

Using Helm, we can install applications such as:

Jenkins
SonarQube
Prometheus
Grafana
Argo CD
Nginx

2. Package Our Own Applications

We can package our Kubernetes application manifests into reusable Helm Charts and deploy them across different environments.

📌 2. Why Do We Need Helm?

To run an application in Kubernetes, we need different Kubernetes resources.

Kubernetes Resource	Description
Pod	Runs application containers
ReplicaSet	Maintains the required number of Pods
Deployment	Manages application deployments and rollouts
StatefulSet	Manages stateful applications
DaemonSet	Runs Pods on selected nodes
Service	Exposes applications through networking
HPA	Automatically scales Pods
Ingress	Manages HTTP/HTTPS traffic
RBAC	Manages access permissions
ConfigMap	Stores application configuration
Secret	Stores sensitive configuration
PersistentVolume	Provides persistent storage
PersistentVolumeClaim	Requests persistent storage

Without Helm: We maintain Kubernetes YAML files manually.

With Helm: We package Kubernetes manifests into reusable Helm Charts.

📌 3. Helm Architecture and Terminology
Term	Description
Helm	Kubernetes package manager
Chart	Collection of files required to deploy an application
Release	An installed instance of a Helm Chart
Repository	Location where Helm Charts are stored
values.yaml	Contains configurable values
templates	Contains Kubernetes YAML templates
Revision	Version of an installed Helm release
📌 4. Helm Installation and Basic Commands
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
│   ├── serviceaccount.yaml
│   ├── NOTES.txt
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
📌 5. Helm Installation Commands
Install a Helm Chart
bash
helm install myrelease .


Description: Installs the Helm Chart from the current directory with the release name myrelease.

List Helm Releases
bash
helm ls


Description: Lists installed Helm releases in the current namespace.

bash
helm ls -A


Description: Lists releases across all namespaces.

Check Release Status
bash
helm status myrelease


Description: Displays the status of the specified release.

Uninstall a Release
bash
helm uninstall myrelease


Description: Uninstalls the specified Helm release.

📌 6. Helm Upgrade and Rollback Commands
Upgrade an Existing Release
bash
helm upgrade myrelease .


Description: Upgrades an existing release using the updated Helm Chart.

Check Release History
bash
helm history myrelease


Description: Displays the revision history of the Helm release.

Rollback to Previous Revision
bash
helm rollback myrelease 1


Description: Rolls back the release to revision 1.

Real-Time Example

Suppose we deploy an application with three revisions:

Revision	Application Version
Revision 1	Version 1
Revision 2	Version 2
Revision 3	Version 3

If Version 3 has issues, execute:

bash
helm rollback myrelease 2


Result: Helm creates a new revision using the configuration from revision 2.

📌 7. Helm Chart Packaging
Package a Helm Chart
bash
helm package flm/


Description: Packages the Helm Chart into a versioned .tgz archive.

Example:

text
flm-0.1.0.tgz

Generate Repository Index
bash
helm repo index .


Description: Generates an index.yaml file containing Helm Chart repository metadata.

📌 8. Helm Repository Management

A Helm Repository is a location where Helm Charts are stored and distributed.

8.1 Add a Helm Repository
bash
helm repo add myrepo https://devops0014.github.io/helm-demo12/


Description: Adds a Helm Repository with the name myrepo.

8.2 List Helm Repositories
bash
helm repo list


Description: Displays all configured Helm Repositories.

8.3 Update Helm Repositories
bash
helm repo update


Description: Updates local chart repository metadata.

8.4 Search Helm Charts
bash
helm search repo myrepo


Description: Lists available charts from the configured repository.

8.5 Install a Chart from Repository
bash
helm install v1 myrepo/mustafa


Description:

v1 – Release name.
myrepo – Repository name.
mustafa – Chart name.
📌 9. Helm with Multiple Environments

In real-time projects, we use the same Helm Chart for multiple environments.

Project Structure
text
myapp/
│
├── Chart.yaml
├── values.yaml
│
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


Key Advantage: We reuse the same Helm Chart and change only environment-specific configuration values.

📌 10. Important Additional Helm Commands
Command	Description
helm lint .	Validates Helm Chart structure
helm template myapp .	Renders Kubernetes YAML locally
helm show values myrepo/chart	Displays default chart values
helm get values myrelease	Displays release values
helm get manifest myrelease	Displays generated Kubernetes manifests
helm dependency update	Downloads chart dependencies
helm pull myrepo/chart	Downloads a Helm Chart
helm upgrade --install myapp .	Installs or upgrades a release
📌 11. Helm + Argo CD in Production

In production environments, Helm and Argo CD are commonly used together.

Deployment Workflow
Developer pushes application code to GitHub.
Jenkins builds the Docker image.
Docker image is pushed to Amazon ECR.
Image tag is updated in the GitOps repository.
Argo CD detects the Git changes.
Argo CD renders Helm templates.
Argo CD synchronizes resources with Kubernetes.
Kubernetes runs the application.
Responsibilities
Tool	Responsibility
Jenkins	CI pipeline
Docker	Containerization
Amazon ECR	Container image registry
Helm	Application packaging
GitHub	Source code and configuration
Argo CD	GitOps continuous delivery
Kubernetes	Runs applications
📌 12. Benefits of Helm
Reusable Kubernetes configurations.
Easy application installation.
Simplified upgrades and rollbacks.
Environment-specific configuration management.
Version management.
Reduced YAML duplication.
Integration with CI/CD pipelines.
Integration with Argo CD.
📌 13. Important Helm Interview Questions
What is Helm and why do we use it?
What is the difference between Helm and Kubernetes?
What is a Helm Chart?
What is a Helm Release?
What is the difference between Chart.yaml and values.yaml?
What happens internally when we execute helm install?
How do you upgrade a Helm release?
How do you roll back a failed deployment?
How do you manage Dev, QA and Production values?
What is the difference between Helm and Kustomize?
How does Argo CD work with Helm?
How do you troubleshoot a failed Helm deployment?
🎯 Conclusion

Helm simplifies Kubernetes application management by packaging Kubernetes manifests into reusable Charts.

It helps DevOps engineers install, configure, upgrade, package and roll back applications efficiently.

Helm + Kubernetes + Argo CD = Powerful GitOps deployment workflow.

Author: Dhanunjay

Project: Helm – Kubernetes Package Management

Technologies: Kubernetes | Helm | Docker | Git | Argo CD
