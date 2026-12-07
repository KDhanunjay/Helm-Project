Helm Project – Kubernetes Application Deployment
1. Introduction

Helm is a package manager for Kubernetes. It helps us install, configure, upgrade, and manage applications in Kubernetes clusters using Helm Charts.

This project demonstrates how to create and manage Kubernetes applications using Helm.

2. What is Helm?

Helm is similar to:

apt in Ubuntu
yum in CentOS/RHEL
Helm in Kubernetes

Using Helm, we can install applications such as:

Jenkins
SonarQube
Prometheus
Grafana
Argo CD
Nginx

Helm also allows us to package our own applications into reusable Helm Charts.

3. Prerequisites
Kubernetes Cluster
kubectl
Helm CLI
Docker
Basic Kubernetes knowledge
4. Helm Installation and Verification

Check Helm version:

bash
helm version

5. Create a Helm Chart
bash
helm create myhelm


This creates a Helm Chart directory containing:

text
myhelm/
├── Chart.yaml
├── values.yaml
├── charts/
├── templates/
└── .helmignore

6. Helm Basic Commands

Install a Helm Chart:

bash
helm install myrelease .


List installed releases:

bash
helm ls


Upgrade a release:

bash
helm upgrade myrelease .


Check release history:

bash
helm history myrelease


Rollback to a previous revision:

bash
helm rollback myrelease 1


Uninstall a release:

bash
helm uninstall myrelease

7. Helm Chart Packaging

Package a Helm Chart:

bash
helm package flm/


Generate repository index:

bash
helm repo index .

8. Helm Repository Management

Add a Helm repository:

bash
helm repo add myrepo https://devops0014.github.io/helm-demo12/


List repositories:

bash
helm repo list


Update repositories:

bash
helm repo update


Search charts:

bash
helm search repo myrepo


Install a chart from a repository:

bash
helm install v1 myrepo/mustafa

9. Helm with Different Environments

Helm allows us to use the same chart for multiple environments.

Example:

text
myapp/
├── Chart.yaml
├── values.yaml
├── values-dev.yaml
├── values-qa.yaml
├── values-prod.yaml
└── templates/
    ├── deployment.yaml
    └── service.yaml


Deploy to Dev:

bash
helm install myapp . -f values-dev.yaml -n dev --create-namespace


Deploy to QA:

bash
helm install myapp . -f values-qa.yaml -n qa --create-namespace


Deploy to Production:

bash
helm install myapp . -f values-prod.yaml -n prod --create-namespace

10. Helm and Argo CD

In production environments, Helm and Argo CD are commonly used together.

Helm packages Kubernetes applications.
Git stores Helm Charts and configuration files.
Argo CD monitors the Git repository.
Argo CD renders Helm templates and synchronizes resources.
Kubernetes runs the applications.
11. Benefits of Helm
Reusable Kubernetes configurations.
Easy application installation.
Simplified upgrades and rollbacks.
Environment-specific configurations.
Application version management.
Easier deployment automation.
Integration with Argo CD and CI/CD pipelines.
12. Conclusion

Helm simplifies Kubernetes application management by packaging Kubernetes manifests into reusable Charts.

It is widely used in DevOps environments for application deployment, configuration management, upgrades, and rollbacks.
