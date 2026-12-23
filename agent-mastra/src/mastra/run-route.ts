/**
 * Parsing the run-scoped model route and model choice OpenBot sends to a native Mastra Bot.
 *
 * The route is a credential for this process's model client only. It is never an instruction and
 * is filtered out of the model's context by buildOpenBotInstructions. A connected run's gateway
 * URL comes only from the route OpenBot supplied, never from a deployment's provider environment.
 */
import { ROUTE_IDS, type RouteId } from "../../../shared/model-call-policy";

export type GatewayWire = "openai" | "anthropic";

export type RunRoute = {
  via: GatewayWire;
  token: string;
  refresh: string;
  policy?: RouteId;
  /** Normalised trusted gateway root, present for a connected Bot run. */
  url?: string;
  /** Model chosen for this run, when OpenBot sent one. */
  model?: string;
  reasoningEffort?: string;
};

type Entry = { description: string; value: string };

type ModelChoice = { model?: string; reasoningEffort?: string };

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/**
 * The trusted OpenBot model gateway root, or undefined for any other address. The gateway path
 * must be a path segment; a full wire URL is normalised back to the root.
 */
export function trustedGatewayRoot(
  value: string | undefined,
): string | undefined {
  const trimmed = text(value);
  if (!trimmed) return undefined;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return undefined;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
  if (url.username || url.password || url.search || url.hash) return undefined;
  const marker = "/api/model-provider";
  const at = url.pathname.indexOf(marker);
  if (at < 0) return undefined;
  const after = url.pathname.slice(at + marker.length);
  const suffix = after.replace(/\/+$/, "");
  if (suffix !== "" && suffix !== "/v1" && suffix !== "/anthropic") {
    return undefined;
  }
  return `${url.origin}${url.pathname.slice(0, at + marker.length)}`;
}

/** The deployment's configured gateway root, derived from its explicit address or provider URL. */
export function environmentGatewayRoot(
  env: Readonly<Record<string, string | undefined>> = process.env,
): string | undefined {
  const explicit = trustedGatewayRoot(env.OPENBOT_MODEL_GATEWAY_URL);
  if (explicit) return explicit;
  for (const variable of ["OPENAI_BASE_URL", "ANTHROPIC_BASE_URL"]) {
    const root = trustedGatewayRoot(env[variable]);
    if (root) return root;
  }
  return undefined;
}

/**
 * A connected run's route, only when its normalised gateway root exactly matches the deployment's
 * configured OpenBot gateway: scheme, hostname, port and path all come from server configuration,
 * never from the caller. Missing configuration rejects every connected route.
 */
export function trustedConnectedRoute(
  route: RunRoute | undefined,
  env: Readonly<Record<string, string | undefined>> = process.env,
): RunRoute | undefined {
  if (!route?.url) return undefined;
  const configured = environmentGatewayRoot(env);
  return configured && route.url === configured ? route : undefined;
}

export function gatewayBaseUrl(root: string, via: GatewayWire): string {
  return via === "anthropic" ? `${root}/anthropic` : `${root}/v1`;
}

function modelChoice(value: unknown): ModelChoice {
  if (typeof value === "string") {
    const model = text(value);
    return model ? { model } : {};
  }
  const choice = record(value);
  if (!choice) return {};
  const model = text(choice.model);
  const reasoningEffort = text(choice.reasoningEffort);
  return {
    ...(model ? { model } : {}),
    ...(reasoningEffort ? { reasoningEffort } : {}),
  };
}

function modelEntry(entries: readonly Entry[]): ModelChoice {
  const entry = entries.find(
    (candidate) =>
      candidate.description === "OpenBot model" &&
      candidate.value.trim() !== "",
  );
  if (!entry) return {};
  try {
    return modelChoice(JSON.parse(entry.value));
  } catch {
    return modelChoice(entry.value);
  }
}

/** The run's model route from the AG-UI context entries, when it is well formed and trusted. */
export function runRouteFromEntries(
  entries: readonly Entry[],
): RunRoute | undefined {
  const entry = entries.find(
    (candidate) =>
      candidate.description === "OpenBot model route" &&
      candidate.value.trim() !== "",
  );
  if (!entry) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(entry.value);
  } catch {
    return undefined;
  }
  const route = record(parsed);
  if (!route) return undefined;
  const via = text(route.via);
  if (via !== "openai" && via !== "anthropic") return undefined;
  const token = text(route.token);
  if (!token) return undefined;
  let url: string | undefined;
  if (route.url !== undefined) {
    url = trustedGatewayRoot(text(route.url));
    if (!url) return undefined;
  }
  const policy = text(route.policy);
  const fromRoute = modelChoice(route.model ?? route.openbotModel);
  const fromEntry = modelEntry(entries);
  const model = fromRoute.model ?? fromEntry.model;
  const reasoningEffort =
    fromRoute.reasoningEffort ?? fromEntry.reasoningEffort;
  return {
    via,
    token,
    refresh: text(route.refresh) ?? "",
    ...(policy && (ROUTE_IDS as readonly string[]).includes(policy)
      ? { policy: policy as RouteId }
      : {}),
    ...(url ? { url } : {}),
    ...(model ? { model } : {}),
    ...(reasoningEffort ? { reasoningEffort } : {}),
  };
}
