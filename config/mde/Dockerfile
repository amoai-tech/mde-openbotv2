# Native MDE frontend, built against the same release as the runtime.
FROM oven/bun:1.4.5@sha256:3aa040e5445efa09d75bb428a64ba50db13e2b3ac9b6b0c7f145615f62b2ee18 AS web-build
WORKDIR /src
COPY package.json bun.lock tsconfig.base.json ./
COPY app/package.json app/package.json
COPY shared/package.json shared/package.json
COPY extension/package.json extension/package.json
COPY management-agent/package.json management-agent/package.json
COPY tokens/package.json tokens/package.json
RUN bun install --frozen-lockfile --ignore-scripts
COPY app/ app/
COPY shared/ shared/
COPY tokens/ tokens/
COPY scripts/generate-app-config.ts scripts/tenant-theme.ts scripts/
COPY release-policy.json ./
COPY config/mde/ config/mde/
ENV TENANT_PACKAGE_DIR=../config/mde
ENV OPENBOT_BUILD_VERSION=v1.2.25
RUN touch .env && bun run generate:app-config && bun run --filter app build

# Official v1.2.25 release digest; preserve native /init and runtime.
FROM ghcr.io/copilotkit/openbot@sha256:ce615d77c45076a32619c936861fa40cee2ad01d3f55d4c3ec5359cec39b978e
COPY config/mde/ /app/config/mde/
ENV TENANT_PACKAGE_DIR=../config/mde
RUN rm -rf /app/app/dist
COPY --from=web-build /src/app/dist/ /app/app/dist/
