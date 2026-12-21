# Deployment and observability

Use the [deployment guide](../../../../docs/deployment.md), the [Railway plan](../../../../docs/mde/railway-deployment-plan.md) and the live service configuration. Record the commit or image digest, service and environment, health, volume mount and resource budget. Keep the Fintech reference and every volume that is not disposable.

Before a stateful upgrade, take a verified backup and restore it to separate storage. Check migration compatibility. Test a restart and the authorized tenant journeys, and write down the exact recovery steps. Never destroy a service to free capacity.

Add instrumentation only for a question you will act on: failed run or tool, latency by stage, duplicate or retry status, provider failure, deployed revision. Use structured, redacted logs with correlation IDs. Keep credentials and private conversation content out.
