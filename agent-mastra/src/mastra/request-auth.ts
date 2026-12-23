/**
 * Who may call this native Mastra server, and which routes a connected Bot may use.
 *
 * The managed credential is OpenBot's own `x-openbot-agent-token`. A connected Bot presents its
 * separate key as `Authorization: Bearer`. Both are compared without leaking length or content
 * through timing, and a managed header always takes precedence: a conflicting or malformed
 * Authorization header never weakens it.
 */
export type AuthMode = "managed" | "connected";

/** Per-request request-context key set after authentication and read by the model callback. */
export const CONNECTED_REQUEST_KEY = "openbot.connected";

export type RequestContextLike = {
  get?: unknown;
  set?: unknown;
};

function matches(offered: string, expected: string): boolean {
  if (!expected || offered.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < offered.length; index += 1) {
    difference |= offered.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
}

/**
 * The mode this request authenticated as, or undefined when it is unauthenticated. Reads the
 * configured values on every call so a rotated credential takes effect without a restart.
 */
export function authModeForRequest(
  request: Request,
  managedToken = process.env.MANAGED_AGENT_TOKEN ?? "",
  connectedToken = process.env.CONNECTED_BOT_TOKEN ?? "",
): AuthMode | undefined {
  const engine = managedToken.trim();
  const connected = connectedToken.trim();
  const managed = request.headers.get("x-openbot-agent-token");
  if (managed !== null)
    return matches(managed.trim(), engine) ? "managed" : undefined;
  const authorization = request.headers.get("authorization");
  const bearer = authorization?.match(/^Bearer ([^\s,]+)$/i)?.[1];
  if (bearer === undefined || connected === engine) return undefined;
  return matches(bearer, connected) ? "connected" : undefined;
}

/** Requests from a connected Bot are limited to its own discovery, capabilities and run routes. */
export function connectedRouteAllowed(
  method: string,
  path: string,
  agentId: string,
): boolean {
  const agent = encodeURIComponent(agentId);
  if (method === "GET") {
    return [
      "/api/agents",
      `/api/agents/${agent}`,
      `/${agent}/capabilities`,
    ].includes(path);
  }
  if (method === "POST") {
    return [
      `/api/agents/${agent}/generate`,
      `/api/agents/${agent}/stream`,
    ].includes(path);
  }
  return false;
}

/**
 * Record the authenticated mode on the request's own RequestContext. Mastra carries that object
 * through every streamed step, so the connected flag does not depend on async-local storage
 * surviving after middleware returns.
 */
export function markAuthMode(requestContext: unknown, mode: AuthMode): boolean {
  if (!requestContext || typeof requestContext !== "object") return false;
  const setter = (requestContext as RequestContextLike).set;
  if (typeof setter !== "function") return false;
  Reflect.apply(setter, requestContext, [CONNECTED_REQUEST_KEY, mode]);
  return true;
}

/** The mode recorded by authenticated middleware, or undefined when it is absent or forged. */
export function authModeFromRequestContext(
  requestContext?: RequestContextLike,
): AuthMode | undefined {
  const getter = requestContext?.get;
  if (!requestContext || typeof getter !== "function") return undefined;
  const value = Reflect.apply(getter, requestContext, [CONNECTED_REQUEST_KEY]);
  return value === "managed" || value === "connected" ? value : undefined;
}
