# MDE tenant

Native OpenBot v1.2.25 tenant package. Migrated from reviewed Open-mde main (a2d1eeb46). One Ask MDE and ten skills. No custom frontend branding code.

Set TENANT_PACKAGE_DIR=../config/mde for both web build and server runtime (relative to server working directory). Use a distinct V2 DEPLOYMENT_ID. Default agent type is built-in until the managed Mastra integration is verified. To activate managed mode set MDE_ASK_MDE_ENABLED=true on Mastra, and set MDE_ASK_MDE_AGENT_TYPE=remote-mastra and PICKED_HARNESS_URL to the private managed Mastra endpoint; an empty endpoint omits the remote bot. Do not enable unsupported transactions. Keep credentials outside Git. Native theme defaults are retained.

Local source validation: bun test tests/mde-tenant.test.ts. Native branding: TENANT_PACKAGE_DIR=../config/mde bun run generate:app-config. Actual server seed/restart and managed tool execution require runtime acceptance.

## Rental database access

Supply only the restricted MDE_BUSINESS_DATABASE_URL and the CA to the Mastra backend.
The adapter uses MDE_BUSINESS_CA_PEM when set. In MDE-QA, supply the existing
MDE_PROFILE_CA_PEM instead and leave MDE_BUSINESS_CA_PEM unset. The adapter
restores single-line PEM formatting in memory and verifies the server certificate
and hostname. Keep both values out of client configuration and source control.

## V2 container deployment

Build from the repository root with `docker build -f config/mde/Dockerfile -t mde-openbot-v2 .`.
The Dockerfile pins Bun 1.4.5 and the official OpenBot v1.2.25 release digest;
verify the upstream signature using docs/cosign.pub and docs/deployment.md.
Keep runtime credentials in Railway, not build arguments. Preserve the native
entrypoint and mount the isolated V2 volume at /var/lib/postgresql. Deploy
agent-mastra/Dockerfile privately first, then config/mde/Dockerfile on port 3001.
A successful image build is not proof of licensed startup or tenant persistence.
