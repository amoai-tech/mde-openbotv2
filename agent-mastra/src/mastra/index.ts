/**
 * Mastra as a Bot.
 *
 * Mastra brings its own HTTP server, so unlike the Python harnesses this one is not a FastAPI app
 * with a route bolted on: it is a plain Mastra server, and that is the whole point. Mastra already
 * serves its agents over its own API, and OpenBot dials that API through `@ag-ui/mastra`, the bridge
 * Mastra and AG-UI maintain between them. See `remoteTransport` in the server.
 *
 * SO THERE IS NO AG-UI ROUTE HERE, deliberately. An earlier version mounted `registerCopilotKit`
 * from `@ag-ui/mastra/copilotkit`, which serves the CopilotKit Runtime protocol rather than AG-UI:
 * a different wire format that answers a run with a complaint about a missing `method` field. The
 * translation belongs on OpenBot's side, in one place, where every remote Bot is governed the same
 * way — not in each harness.
 */
import { readFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { Agent } from "@mastra/core/agent";
import type { MastraModelConfig } from "@mastra/core/llm";
import { Mastra } from "@mastra/core/mastra";
import {
  isMalformedFunctionCallError,
  StreamErrorRetryProcessor,
} from "@mastra/core/processors";
import { registerApiRoute } from "@mastra/core/server";
import { listenPort } from "../../../shared/listen-port";
import { passFetch, RunPass } from "../../../shared/model-pass";
import {
  apiKeyOrPlaceholder,
  botSettings,
  defaultModelFor,
  providerSpec,
  requiresResponsesApi,
} from "../../../shared/model-providers";
import { reasoningTagsFetch } from "../../../shared/reasoning-tags";
import { signingFetch } from "./gemini-signatures";
import {
  bindRequestAuthority,
  closeNativeAuthority,
  createNativeAuthority,
  type NativeAuthority,
} from "./native-authority";
import {
  isPrivateWorkflowRoute,
  openPrivateWorkflowStorage,
} from "./private-workflow-storage";
import { startReceiptCleanup } from "./prune-receipts";
import { withPromptCache } from "./prompt-cache";
import {
  routeAt,
  withStatelessReasoning,
  withThinkingBinding,
} from "./reasoning-carry";
import { RenderBudgetProcessor } from "./render-budget";
import {
  authModeForRequest,
  authModeFromRequestContext,
  connectedRouteAllowed,
  markAuthMode,
} from "./request-auth";
import {
  environmentGatewayRoot,
  gatewayBaseUrl,
  type RunRoute,
  runRouteFromEntries,
  trustedConnectedRoute,
} from "./run-route";
import { withDefaultToolCallIndexes } from "./tool-call-index";

/** The providers this Bot can drive: the ones whose SDK modules it loads below. */

const SUPPORTED_PROVIDERS = new Set(["openai", "anthropic"]);

/**
 * The model this Bot answers with, read from the spec file rather than remembered in this file.
 *
 * `shared/model-providers.json` holds this Bot's `bots.agent-mastra` row and the provider facts
 * around it; `BOT_PROVIDER` and `BOT_MODEL` still win over both, as they always have. The file
 * says which providers exist; this file still decides which of them it can drive, because only two
 * SDK modules are loaded here. Both halves refuse at startup: a provider the file has not heard of,
 * and one it has that this harness has no module for, used to fall through to the OpenAI branch
 * below and answer with a model the deployment never chose.
 */
type ModelBuild = {
  pass?: RunPass;
  route?: RunRoute;
  connected?: boolean;
};

type ProviderId = "openai" | "anthropic";

function providerEnvironment(provider: ProviderId): {
  baseURL: string | undefined;
  key: string | undefined;
} {
  if (provider === "anthropic") {
    const baseURL = process.env.ANTHROPIC_BASE_URL?.trim();
    return {
      baseURL: baseURL === "" ? undefined : baseURL,
      key: process.env.ANTHROPIC_API_KEY,
    };
  }
  const baseURL = process.env.OPENAI_BASE_URL?.trim();
  return {
    baseURL: baseURL === "" ? undefined : baseURL,
    key: process.env.OPENAI_API_KEY,
  };
}

function clearProviderBaseUrl(provider: ProviderId): void {
  if (provider === "anthropic") delete process.env.ANTHROPIC_BASE_URL;
  else delete process.env.OPENAI_BASE_URL;
}

function resolveModelSetup(route: RunRoute | undefined, connected: boolean) {
  const settings = botSettings("agent-mastra");
  const providerName = route?.via ?? settings.provider;
  const spec = providerSpec(providerName);
  if (!spec) {
    // What to use is what this harness answers on, which is narrower than the registry.
    throw new Error(
      `BOT_PROVIDER=${providerName} is not one this Bot knows. Use ${[...SUPPORTED_PROVIDERS].join(" or ")}.`,
    );
  }
  if (!SUPPORTED_PROVIDERS.has(spec.id)) {
    throw new Error(
      `BOT_PROVIDER=${providerName} names ${spec.label}, and this Bot loads no ${spec.label} module. It answers on OpenAI and Anthropic only.`,
    );
  }
  const provider = spec.id as ProviderId;
  const model =
    route?.model ??
    (route && settings.provider !== route.via
      ? defaultModelFor(route.via)
      : settings.model);
  const environment = providerEnvironment(provider);
  let baseURL = environment.baseURL;
  if (route) {
    if (connected) {
      if (!route.url) {
        throw new Error(
          "Connected Bot requires a trusted OpenBot model gateway",
        );
      }
      baseURL = gatewayBaseUrl(route.url, route.via);
    } else {
      const root = environmentGatewayRoot(process.env);
      baseURL = root
        ? gatewayBaseUrl(root, route.via)
        : route.via === settings.provider
          ? baseURL
          : undefined;
    }
  }
  // Provider modules create default clients at import, which reject Compose's empty overrides.
  if (!baseURL) clearProviderBaseUrl(provider);
  return { spec, provider, model, baseURL, key: environment.key };
}

async function anthropicModel(
  setup: ReturnType<typeof resolveModelSetup>,
  key: string | undefined,
  passing: ReturnType<typeof passFetch> | undefined,
  route: RunRoute | undefined,
  viaGateway: boolean,
) {
  const { createAnthropic } = await import("@ai-sdk/anthropic");
  // Other harnesses accept an Anthropic origin; AI SDK expects the /v1 API prefix.
  const origin = (setup.baseURL ?? "https://api.anthropic.com").replace(
    /\/+$/,
    "",
  );
  // Each step reads the prefix the step before it wrote from Anthropic's prompt cache
  // (prompt-cache.ts), and on a model that binds each thinking block to the history before it,
  // a block whose prefix changed is dropped rather than the request refused (reasoning-carry.ts).
  return withPromptCache(
    withThinkingBinding(
      createAnthropic({
        baseURL: origin.endsWith("/v1") ? origin : `${origin}/v1`,
        ...(key ? { apiKey: key } : {}),
        ...(passing ? { fetch: passing } : {}),
      })(setup.model),
      routeAt(
        "anthropic",
        setup.model,
        setup.baseURL,
        viaGateway,
        route?.policy,
      ),
      origin,
    ),
    origin,
  );
}

async function openAIModel(
  setup: ReturnType<typeof resolveModelSetup>,
  key: string | undefined,
  passing: ReturnType<typeof passFetch> | undefined,
  route: RunRoute | undefined,
  viaGateway: boolean,
) {
  const { createOpenAI } = await import("@ai-sdk/openai");
  const compatible =
    Boolean(setup.baseURL) &&
    setup.baseURL?.replace(/\/+$/, "") !== "https://api.openai.com/v1";
  // OpenAI's own address answers on the Responses API. So does OpenBot's model gateway for a model
  // OpenAI serves only there (GPT-5.4 on, GPT-6): the gateway sends the call on to OpenAI's API,
  // the provider table's row for it (reasoning-carry.ts). On Chat Completions such a model hands
  // no reasoning back, and OpenAI refuses its tools at a reasoning effort (live, 11 Dec 2026).
  // Any other compatible endpoint, and any other model on the gateway (Gemini, Grok), keeps Chat
  // Completions, as the table's row for such an address says.
  const responsesApi =
    !compatible || (viaGateway && requiresResponsesApi(setup.model));
  const openai = createOpenAI({
    baseURL: setup.baseURL ?? "https://api.openai.com/v1",
    apiKey: key ?? (compatible ? apiKeyOrPlaceholder(setup.key) : undefined),
    // A compatible address may stream tool calls without the index the SDK requires
    // (tool-call-index.ts), may serve Gemini, which refuses a handed-back call without its
    // thought signature (gemini-signatures.ts), and may serve a model that writes its reasoning
    // into its answer text, as Gemma 4 does on Google's endpoint (shared/reasoning-tags.ts). Each
    // is a Chat Completions repair; the Responses path needs none of them. The run's pass is the
    // innermost, so a call sent again after a renewal is the signed one.
    ...(compatible && !responsesApi
      ? {
          fetch: withDefaultToolCallIndexes(
            reasoningTagsFetch(signingFetch(passing)),
          ),
        }
      : passing
        ? { fetch: passing }
        : {}),
  });
  if (!responsesApi) return openai.chat(setup.model);
  // Stateless, each step's reasoning handed back with its encrypted content, where the route
  // carries it so (reasoning-carry.ts).
  return withStatelessReasoning(
    openai.responses(setup.model),
    routeAt("openai", setup.model, setup.baseURL, viaGateway, route?.policy),
  );
}

async function buildModel({
  pass: runPass,
  route,
  connected = false,
}: ModelBuild = {}) {
  const setup = resolveModelSetup(route, connected);
  // The run's own gateway pass, only where the address is OpenBot's model gateway. Its fetch sends
  // each call on the run's newest pass, and renews it once when the gateway says it ran out
  // (shared/model-pass.ts).
  const pass =
    runPass && setup.baseURL && onTheGateway(setup.baseURL)
      ? runPass
      : undefined;
  if (connected && !pass) {
    throw new Error(
      "Connected Bot requires a run pass and configured OpenBot gateway",
    );
  }
  const key = pass?.token;
  const passing = pass ? passFetch(pass) : undefined;
  // The provider-table row this model is called on, for how its reasoning goes back to it
  // (reasoning-carry.ts).
  const viaGateway =
    Boolean(setup.baseURL) && onTheGateway(setup.baseURL ?? "");
  return setup.provider === "anthropic"
    ? anthropicModel(setup, key, passing, route, viaGateway)
    : openAIModel(setup, key, passing, route, viaGateway);
}
const port = listenPort(process.env.PORT, 4213);
if (!port.ok) throw new Error(port.reason);

export const openbotBaseInstructions =
  "Answer the question you are asked, briefly and correctly.";

const RUN_GUIDANCE_DESCRIPTIONS = [
  "OpenBot standing role",
  "OpenBot granted tools guidance",
] as const;
const RUN_GUIDANCE_CAPABILITIES = {
  // modelGateway: this harness can call OpenBot's model gateway with the run's pass (see onTheGateway).
  custom: {
    "openbot.runGuidance": { version: 1 },
    "openbot.modelGateway": { version: 1 },
  },
} as const;

type OpenBotInstructionArgs = {
  requestContext?: {
    get(key: string): unknown;
  };
};

function agUiContextEntries(
  requestContext?: OpenBotInstructionArgs["requestContext"],
) {
  const agUi = requestContext?.get("ag-ui");
  if (
    typeof agUi !== "object" ||
    agUi === null ||
    !("context" in agUi) ||
    !Array.isArray(agUi.context)
  ) {
    return [];
  }
  return agUi.context;
}

type ContextEntry = { description: string; value: string };

function isContextEntry(entry: unknown): entry is ContextEntry {
  return (
    typeof entry === "object" &&
    entry !== null &&
    "description" in entry &&
    typeof entry.description === "string" &&
    "value" in entry &&
    typeof entry.value === "string"
  );
}

/**
 * What the model is told: the base line, OpenBot's five model-visible entries in a fixed order,
 * then whatever the calling surface sent, as `description: value`.
 * Role and tool guidance come from this request only. Blank or duplicate entries add no guidance.
 *
 * Every other `OpenBot …` entry is for this process, not the model: the Bot id, the deployment's
 * tool list, and the signed run assertion, which is a credential. The server keeps callers out of
 * that namespace (`RESERVED_MASTRA_CONTEXT_DESCRIPTIONS` in the server), so the prefix
 * is a safe line to draw. `OpenBot personal memory` is for the model, but as untrusted data, not
 * as an instruction: the server sends the same records as a quoted conversation row
 * (`quotedConversationRow` in the server), so it stays out of here too. Caller context
 * used to be dropped here altogether, although the server forwards it and every other harness puts
 * it in front of the model.
 */
export function buildOpenBotInstructions({
  requestContext,
}: OpenBotInstructionArgs = {}) {
  const contextEntries =
    agUiContextEntries(requestContext).filter(isContextEntry);
  const guidance = RUN_GUIDANCE_DESCRIPTIONS.flatMap((description) => {
    const matches = contextEntries.filter(
      (entry) => entry.description === description,
    );
    if (matches.length > 1) {
      console.warn(
        `Ignoring duplicate OpenBot run guidance entry: ${description}`,
      );
      return [];
    }
    const value = matches[0]?.value.trim();
    return value ? [value] : [];
  });
  const nonBlankContext = contextEntries.filter((entry) => entry.value.trim());
  const learnedSkills = nonBlankContext
    .filter((entry) => entry.description === "OpenBot learned skills")
    .map((entry) => entry.value.trim());
  // Who the person is, which every Bot is told so it calls them "you" (`PERSON_CONTEXT`).
  const person = nonBlankContext
    .filter((entry) => entry.description === "OpenBot person")
    .map((entry) => entry.value.trim());
  // In a conversation the person imported, that its earlier replies are this Bot's own
  // (`IMPORTED_CONVERSATION_CONTEXT`).
  const imported = nonBlankContext
    .filter((entry) => entry.description === "OpenBot imported conversation")
    .map((entry) => entry.value.trim());
  const callerInstructions = nonBlankContext
    .filter((entry) => !entry.description.startsWith("OpenBot "))
    .map((entry) =>
      entry.description.trim()
        ? `${entry.description.trim()}: ${entry.value.trim()}`
        : entry.value.trim(),
    );

  const instructions = [
    ...guidance,
    ...learnedSkills,
    ...person,
    ...imported,
    ...callerInstructions,
  ];
  if (instructions.length === 0) return openbotBaseInstructions;
  return [openbotBaseInstructions, ...instructions].join("\n\n");
}

/** OpenBot's model gateway: its OpenAI and Anthropic wires are under this path on the server. */
const GATEWAY_PATH = "/api/model-provider/";

function onTheGateway(baseURL: string): boolean {
  try {
    return `${new URL(baseURL.trim()).pathname.replace(/\/+$/, "")}/`.includes(
      GATEWAY_PATH,
    );
  } catch {
    return false;
  }
}

/**
 * The run's own gateway token, in its organization, which the server sends a harness it runs as
 * the `OpenBot model route` context entry: `{"via": "openai" | "anthropic", "token": ...}`.
 *
 * One harness serves every organization of an OpenBot, and the key in its environment is the
 * deployment's gateway token, which names one organization. A run with none keeps that key.
 */
export function runKeyFrom(
  requestContext?: OpenBotInstructionArgs["requestContext"],
): string | undefined {
  return runRouteFrom(requestContext)?.token;
}

function runRouteFrom(
  requestContext?: OpenBotInstructionArgs["requestContext"],
  connected = false,
): RunRoute | undefined {
  const route = runRouteFromEntries(
    agUiContextEntries(requestContext).filter(isContextEntry),
  );
  if (!connected) return route;
  // A connected caller may name only the deployment's configured OpenBot gateway root, never an
  // arbitrary host it supplies in the request context.
  return trustedConnectedRoute(route, process.env);
}

/** Each run's pass and the route credential it was made from, kept with that run's context. */
const runPasses = new WeakMap<object, { routeKey: string; pass: RunPass }>();

function runPassFrom(
  requestContext: OpenBotInstructionArgs["requestContext"] | undefined,
  route: RunRoute | undefined,
  connected: boolean,
): RunPass | undefined {
  if (!route || !requestContext) return undefined;
  const routeKey = [
    route.via,
    route.url ?? "",
    route.token,
    route.refresh,
    route.policy ?? "",
    route.model ?? "",
  ].join("\u0000");
  const cached = runPasses.get(requestContext);
  if (cached?.routeKey === routeKey) return cached.pass;
  // Connected renewal presents only the run's refresh bearer; a managed renewal also presents
  // this engine's own secret. A connected run never gets the deployment's secret.
  const pass = new RunPass(
    route.token,
    route.refresh,
    connected ? "" : (process.env.MANAGED_AGENT_TOKEN ?? ""),
    connected,
  );
  runPasses.set(requestContext, { routeKey, pass });
  return pass;
}
// Built at start, so a provider this Bot cannot drive is refused before it serves anything.
const deploymentModel = await buildModel();

function managedAgent(
  id: string,
  tenantInstructions?: string,
  tools?: typeof import("./mde-tools").mdeRentalTools,
) {
  const renderBudget = new RenderBudgetProcessor();
  return new Agent({
    id,
    name: id,
    ...(tools ? { tools } : {}),
    instructions: tenantInstructions
      ? (args) =>
          [tenantInstructions, buildOpenBotInstructions(args)].join("\n\n")
      : buildOpenBotInstructions,
    // A run that brought its own gateway token answers on a model that calls with it.
    // The cast is type-only: @ai-sdk/openai 4.0.109 and @ai-sdk/anthropic 4.0.97 (what the model lock
    // was proven on) carry @ai-sdk/provider 4.0.36, and the locked @mastra/core 1.82.0 types its
    // model against 4.0.35. Same interface at run time. Drop it when the lock moves to a newer core.
    model: async ({ requestContext }): Promise<MastraModelConfig> => {
      const mode = authModeFromRequestContext(requestContext);
      if (!mode) {
        throw new Error("Authenticated request mode is missing");
      }
      const connected = mode === "connected";
      const route = runRouteFrom(requestContext, connected);
      if (connected && !route) {
        throw new Error("Connected Bot requires an OpenBot model route");
      }
      const pass = runPassFrom(requestContext, route, connected);
      if (connected && !pass) {
        throw new Error(
          "Connected Bot requires a run pass and configured OpenBot gateway",
        );
      }
      if (!pass && !route && !connected) {
        return deploymentModel as MastraModelConfig;
      }
      return (await buildModel({
        pass,
        route,
        connected,
      })) as MastraModelConfig;
    },
    /*
     * Mastra keeps its own stability error processors alongside this one, except its stream retry,
     * which this one takes the place of (the same id).
     *
     * NO RETRY BENEATH OPENBOT'S. Mastra and the AI SDK each ask a 429 or 5xx again by status alone
     * (Mastra's stream retry twice more after 3 s, the AI SDK twice more), and neither reads
     * `x-should-retry: false`. On OpenBot's model gateway, which has already asked as often as
     * OpenBot's one retry policy allows (shared/model-retry.ts), each final answer was asked three
     * times. So both are off: the stream retry keeps only a malformed tool call, which is the model's
     * answer asked for again, not a provider's failure.
     */
    errorProcessors: [
      new StreamErrorRetryProcessor({
        maxRetries: 0,
        // retry-policy: a malformed tool call is the model's answer asked again, never a provider failure
        matchers: [{ match: isMalformedFunctionCallError, maxRetries: 2 }],
      }),
    ],
    // The tenant Bot draws at most twice per result (render-budget.ts), whatever the model does.
    ...(tenantInstructions
      ? {
          inputProcessors: [renderBudget],
          outputProcessors: [renderBudget],
        }
      : {}),
    // Mastra's own cap once error processors are configured, said here so it is not a warning.
    maxProcessorRetries: 3,
    // The AI SDK's own retries, said on the agent: Mastra reads an agent's own value, 0 included,
    // over a call's.
    maxRetries: 0,
  });
}

// The dedicated MDE deployment may register its versioned tenant agent beside the generic harness.
// Select it by the native remote agent ID, never by user text or caller-supplied context.
// The tenant file is operator-controlled; instructions do not grant business tools.
type MdePackageFailure =
  | "missing_file"
  | "unreadable_file"
  | "invalid_yaml"
  | "invalid_agents"
  | "invalid_prompt"
  | "invalid_tools";

class MdePackageError extends Error {
  constructor(readonly reason: MdePackageFailure) {
    super(`Ask MDE registration failed: ${reason}`);
  }
}

function mdeTenantPrompt(): string {
  // Resolve from the module, not the working directory. Mastra starts its built
  // entry in .mastra/output; source checkout and packaged layout are relocatable.
  const bundled =
    basename(import.meta.dir) === "output" &&
    basename(dirname(import.meta.dir)) === ".mastra";
  const path = resolve(
    import.meta.dir,
    bundled
      ? "../../config/mde/agents.yaml"
      : "../../../config/mde/agents.yaml",
  );
  let contents: string;
  try {
    contents = readFileSync(path, "utf8");
  } catch (error) {
    const code =
      error instanceof Error && "code" in error ? error.code : undefined;
    throw new MdePackageError(
      code === "ENOENT" ? "missing_file" : "unreadable_file",
    );
  }
  let data: unknown;
  try {
    data = Bun.YAML.parse(contents);
  } catch {
    // YAML parser messages may quote the source. Never expose them.
    throw new MdePackageError("invalid_yaml");
  }
  if (
    !data ||
    typeof data !== "object" ||
    !("agents" in data) ||
    !Array.isArray(data.agents)
  ) {
    throw new MdePackageError("invalid_agents");
  }
  const matches = data.agents.filter(
    (agent: unknown) =>
      !!agent &&
      typeof agent === "object" &&
      "id" in agent &&
      agent.id === "ask-mde",
  );
  const prompt: unknown = matches[0]?.system_prompt;
  if (matches.length !== 1 || typeof prompt !== "string" || !prompt.trim()) {
    throw new MdePackageError("invalid_prompt");
  }
  return prompt.trim();
}

const agents: Record<string, Agent> = {};
if (process.env.MDE_ASK_MDE_ENABLED === "true") {
  // Refuse startup if the explicitly enabled tenant cannot register. Expose
  // only Ask MDE so native discovery can resolve Bots without a remote agent ID.
  const prompt = mdeTenantPrompt();
  try {
    const { mdeRentalTools } = await import("./mde-tools");
    agents["ask-mde"] = managedAgent("ask-mde", prompt, mdeRentalTools);
  } catch {
    // Refuse a broken enabled tenant without exposing module paths or import errors.
    throw new MdePackageError("invalid_tools");
  }
} else {
  // Stock deployments retain the upstream managed agent and do not load MDE.
  agents.openbot = managedAgent("openbot");
}

const privateWorkflowStorage = await openPrivateWorkflowStorage();
// Private customer authority needs the durable replay store; without it, or without complete trusted
// configuration, this stays null and every request is public discovery only.
let nativeAuthority: NativeAuthority | null = null;
try {
  nativeAuthority =
    process.env.MDE_ASK_MDE_ENABLED === "true"
      ? createNativeAuthority(
          process.env,
          await privateWorkflowStorage?.storage.getStore("workflows"),
        )
      : null;
  if (nativeAuthority && privateWorkflowStorage) {
    // Stop the timer first and release the resolver pool before the workflow pool ends.
    const stopReceiptCleanup = startReceiptCleanup(privateWorkflowStorage.pool);
    privateWorkflowStorage.storage.onClose(stopReceiptCleanup);
    privateWorkflowStorage.storage.onClose(() =>
      closeNativeAuthority(nativeAuthority),
    );
  }
} catch (error) {
  await closeNativeAuthority(nativeAuthority).catch(() => undefined);
  await privateWorkflowStorage?.storage.close().catch(() => undefined);
  throw error;
}

export const mastra = new Mastra({
  agents,
  ...(privateWorkflowStorage
    ? {
        storage: privateWorkflowStorage.storage,
        recovery: { workflows: "off", durableAgents: "off" } as const,
      }
    : {}),
  server: {
    port: port.port,
    host: "0.0.0.0",
    middleware: [
      // Everything but `/health`, which Compose polls before any token exists.
      async (context, next) => {
        const path = new URL(context.req.url).pathname;
        if (path === "/health") return next();
        const mode = authModeForRequest(context.req.raw);
        if (!mode) return context.json({ error: "unauthorised" }, 401);
        if (
          mode === "connected" &&
          !connectedRouteAllowed(
            context.req.method,
            path,
            Object.keys(agents)[0],
          )
        ) {
          return context.json({ error: "forbidden" }, 403);
        }
        const contextGetter = Reflect.get(context as object, "get");
        const requestContext =
          typeof contextGetter === "function"
            ? Reflect.apply(contextGetter, context, ["requestContext"])
            : undefined;
        if (!markAuthMode(requestContext, mode)) {
          return context.json({ error: "unavailable" }, 503);
        }
        // A shared service token is not a customer actor: with private storage on, only the plain
        // stream/generate routes are served; every checkpoint/resume route is refused.
        if (
          privateWorkflowStorage &&
          isPrivateWorkflowRoute(path, context.req.method)
        ) {
          return context.json({ error: "actor_required" }, 403);
        }
        // After the token check, so only OpenBot's server can present a signed run at all.
        await bindRequestAuthority(context, nativeAuthority);
        return next();
      },
    ],
    apiRoutes: [
      registerApiRoute("/health", {
        method: "GET",
        handler: async (context) =>
          context.json({ ok: true, harness: "mastra" }),
      }),
      // Native Mastra discovery uses a per-agent route outside the built-in `/api` namespace.
      registerApiRoute(
        `/${encodeURIComponent(Object.keys(agents)[0])}/capabilities`,
        {
          method: "GET",
          requiresAuth: true,
          handler: async (context) => context.json(RUN_GUIDANCE_CAPABILITIES),
        },
      ),
    ],
  },
});
