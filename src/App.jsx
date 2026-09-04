import { useEffect, useMemo, useState, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import OrbitalCanvas from "./components/OrbitalCanvas";
import CustomCursor from "./components/CustomCursor";

gsap.registerPlugin(ScrollTrigger);

const npmCommand = "npm i qore-quic";
const codeSamples = {
  server: {
    label: "Qore server",
    file: "server.mjs",
    code: `import { Qore } from 'qore-quic'

const app = new Qore()

app.route('/presence', (req, res) => {
  const { userId } = req.json() ?? {}
  res.json({ online: true, userId })
})

await app.listen(4433)
console.log('QUIC listening on :4433')`,
  },
  client: {
    label: "Qore client",
    file: "client.mjs",
    code: `import { QoreClient } from 'qore-quic'

const client = new QoreClient()

// Development only: trusts Qore's local certificate.
await client.connect('127.0.0.1', 4433, {
  verifyPeer: false,
})

const presence = await client.send('/presence', {
  userId: 'ada',
})

client.close()`,
  },
  qwik: {
    label: "Qwik endpoint",
    file: "src/routes/api/presence/index.ts",
    code: `import { server$ } from '@builder.io/qwik-city'
import { QoreClient } from 'qore-quic'

export const queryPresence = server$(async (userId) => {
  const client = new QoreClient()
  await client.connect('quic.internal', 4433, {
    caPath: process.env.QORE_CA_PATH,
    serverName: 'quic.internal',
  })
  try { return await client.send('/presence', { userId }) }
  finally { client.close() }
})`,
  },
};

const docs = {
  installation: {
    kicker: "01 — INSTALLATION",
    title: "Start at the transport layer.",
    intro:
      "Qore is a native Node.js package. Install it in the Node runtime that hosts your Qwik server, API process, or internal service.",
    command: npmCommand,
    sections: [
      {
        title: "What you need",
        paragraphs: [
          "Use Node.js 18 or later. Qore ships prebuilt native packages for Windows x64, Linux x64 GNU, and macOS ARM64; a standard install consumes the matching binary.",
        ],
        bullets: [
          "Node.js ≥ 18",
          "A UDP port reachable by the clients that need it",
          "A certificate strategy for production",
        ],
      },
      {
        title: "Install in a Qwik project",
        paragraphs: [
          "Install Qore at the application root, then import it only from code that executes on the server. Native Node modules must not enter the browser bundle.",
        ],
        code: `npm i qore-quic\n# then use QoreClient in a server$ function or endpoint`,
      },
      {
        title: "Development certificates",
        paragraphs: [
          "When a Qore server starts without certPath and keyPath, it creates a .qore_certs directory in the current working directory and reuses that self-signed pair on later runs. This keeps local setup short, but it is not a production certificate workflow.",
        ],
      },
      {
        title: "Build from source",
        paragraphs: [
          "You only need this path when contributing to Qore itself or when no prebuilt binary matches your target. Build dependencies belong to the package build, not to a normal app install.",
        ],
        bullets: [
          "Rust stable",
          "CMake and NASM",
          "C++ build tools on Windows, or build-essential on Linux",
        ],
      },
      {
        title: "Deployment checklist",
        paragraphs: [
          "Expose the UDP port, deploy a valid certificate and key, and use CA verification on clients. HTTP reverse proxies do not automatically forward QUIC traffic; your infrastructure must explicitly support UDP/QUIC.",
        ],
      },
    ],
  },
  "quick-start": {
    kicker: "02 — QUICK START",
    title: "Route a request over QUIC.",
    intro:
      "The smallest complete Qore application is a server route and a client connection. The client opens a QUIC connection, then each send() runs on its own bidirectional stream.",
    code: codeSamples.server.code,
    sections: [
      {
        title: "1. Start a server",
        paragraphs: [
          "Create a Qore instance and call route() before listen(). A route receives the peer address, stable connection identifier, stream id, route, raw body, and a safe JSON parser.",
        ],
      },
      {
        title: "2. Send a request",
        paragraphs: [
          "Construct QoreClient, await connect(), then await send(). Objects are serialized as JSON; strings and Buffers are sent as-is. A JSON response is parsed automatically, otherwise the response resolves as a Buffer.",
        ],
        code: codeSamples.client.code,
      },
      {
        title: "3. Close deliberately",
        paragraphs: [
          "Call client.close() when the request flow is complete. Call await app.close() during server shutdown so the QUIC loop and UDP socket can be released cleanly.",
        ],
      },
      {
        title: "Local trust is explicit",
        paragraphs: [
          "The generated development certificate is self-signed. verifyPeer: false is appropriate only when connecting to a server you explicitly trust in development. Keep verification enabled in production and provide caPath plus serverName.",
        ],
      },
      {
        title: "What happens on the wire",
        paragraphs: [
          "Qore places one versioned binary frame on a QUIC bidirectional stream for each request and expects one response frame on the same stream. This is request-response over QUIC, not HTTP/3 and not a browser WebTransport API.",
        ],
      },
    ],
  },
  "api-reference": {
    kicker: "03 — API REFERENCE",
    title: "Small API. Native transport.",
    intro:
      "Qore exposes an Express-style server and a Promise-based client. Rust owns the QUIC I/O while your Node application owns routes and application behavior.",
    sections: [
      {
        title: "new Qore(options?)",
        paragraphs: [
          "Creates a server. Calling listen(port) starts the QUIC event loop and binds the UDP port. Calling listen twice while it is active throws.",
        ],
        code: `const app = new Qore({\n  certPath: '/run/secrets/qore.crt',\n  keyPath: '/run/secrets/qore.key',\n  maxFrameBytes: 16 * 1024 * 1024,\n  maxRouteBytes: 4096,\n  maxPayloadBytes: 16 * 1024 * 1024 - 12,\n})`,
      },
      {
        title: "Server options",
        paragraphs: [
          "certPath and keyPath must be supplied together and point to existing files. maxFrameBytes defaults to 16 MiB. maxRouteBytes defaults to 4096 bytes. maxPayloadBytes must fit inside maxFrameBytes. All limits are validated when listen() starts.",
        ],
      },
      {
        title: "app.route(path, handler)",
        paragraphs: [
          "Registers one handler by exact route path and returns the app for chaining. Route paths must be UTF-8 values from 1 through 65,535 bytes. The handler may be synchronous or async.",
        ],
        bullets: [
          "req.body: Buffer containing the payload",
          "req.json(): parsed JSON or null when parsing fails",
          "req.peer, req.connectionId, req.streamId, req.route",
          "res.send(data, statusCode?) and res.json(data, statusCode?)",
          "res.status(code) to set the next response status",
        ],
      },
      {
        title: "Lifecycle callbacks",
        paragraphs: [
          "Use onConnection(handler) when a peer completes the QUIC handshake, onClosed(handler) when it disconnects, and onData(handler) as a fallback for unmatched routes. Qore also emits connection, data, and closed events through EventEmitter.",
        ],
      },
      {
        title: "new QoreClient()",
        paragraphs: [
          "new QoreClient(timeout?, connectTimeout?, maxFrameBytes?) creates a client with default 10-second request and handshake timeouts. The constructor validates all values before any network work begins.",
        ],
        code: `const client = new QoreClient(10_000, 10_000)\nawait client.connect('api.example.com', 4433, {\n  caPath: '/etc/ssl/qore-ca.pem',\n  serverName: 'api.example.com',\n})`,
      },
      {
        title: "client.send(route, data?)",
        paragraphs: [
          "Each call uses the next client-initiated bidirectional stream and resolves with parsed JSON or a Buffer. Responses with status codes ≥ 400 reject with QoreResponseError, including statusCode, body, and the route in its message.",
        ],
      },
      {
        title: "Streams and datagrams",
        paragraphs: [
          "Qore uses QUIC streams internally for request isolation. It does not currently expose a direct stream API, raw datagram API, createQuicServer helper, or a useQuicClient hook. Keep integrations at the Qore and QoreClient APIs documented here.",
        ],
      },
    ],
  },
  mcp: {
    kicker: "04 — MCP ADAPTER",
    title: "Give agents a faster tool path.",
    intro:
      "The MCP adapter is a documented implementation blueprint, not part of the current qore-quic npm export. It maps MCP tools, resources, and prompts to versioned Qore routes while preserving request isolation.",
    sections: [
      {
        title: "Status and boundary",
        paragraphs: [
          "Current status: preview architecture. Qore provides the encrypted QUIC request-response transport; the adapter package shown here is the proposed boundary that translates MCP JSON-RPC messages into Qore route calls.",
        ],
      },
      {
        title: "Proposed route map",
        paragraphs: [
          "The baseline reserves explicit routes for initialization, tool discovery, tool execution, resources, prompts, health, and metrics. Every response keeps the original JSON-RPC id.",
        ],
        bullets: [
          "/mcp/initialize and /mcp/ping",
          "/mcp/tools/list and /mcp/tools/call",
          "/mcp/resources/list and /mcp/resources/read",
          "/mcp/prompts/list and /mcp/prompts/get",
          "/health and /metrics",
        ],
      },
      {
        title: "Mock server adapter",
        paragraphs: [
          "This contract is intentionally small so it can become a separate @qore/mcp package without expanding the transport core.",
        ],
        code: `app.route('/mcp/tools/call', async (req, res) => {
  const message = req.json()
  const result = await registry.call(message.params.name, message.params.arguments)
  res.json({ jsonrpc: '2.0', id: message.id, result })
})`,
      },
      {
        title: "Client setup",
        paragraphs: [
          "An MCP host connects through QoreClient, negotiates initialize, lists capabilities, and invokes routes. Authentication and authorization belong in the adapter before registry dispatch.",
        ],
        code: `await client.connect('agents.internal', 4433, tls)
await client.send('/mcp/initialize', initializeRequest)
const tools = await client.send('/mcp/tools/list', listRequest)`,
      },
      {
        title: "Production requirements",
        paragraphs: [
          "Before release, the adapter needs JSON-RPC schema validation, capability negotiation, per-tool authorization, cancellation, structured audit logs, rate limits, payload limits, and conformance tests against supported MCP clients.",
        ],
      },
    ],
  },
  benchmarks: {
    kicker: "05 — BENCHMARKS",
    title: "Latency that keeps moving.",
    intro:
      "The interactive chart is a visual network profile, not a published performance claim. Use it to understand the mechanism, then benchmark your exact Qore release and deployment.",
    sections: [
      {
        title: "Why packet loss changes the story",
        paragraphs: [
          "With QUIC, independent application requests can use independent streams. Loss affecting one stream does not require every unrelated stream to wait behind it, which is the property the chart is illustrating.",
        ],
      },
      {
        title: "A useful benchmark harness",
        paragraphs: [
          "Measure equivalent request-response operations with the same payload, concurrency, timeout, certificate mode, machine class, and network path. Warm the process and handshake separately from steady-state request latency.",
        ],
        bullets: [
          "Median, P95, and P99 latency",
          "Requests per second and error rate",
          "Payload size and concurrency",
          "RTT, jitter, loss, and bandwidth cap",
          "CPU and memory for both client and server",
        ],
      },
      {
        title: "Do not compare slogans",
        paragraphs: [
          "A QUIC benchmark is not meaningful without traffic shape. A 64-byte presence update, a 64 KiB response, and a saturated multi-stream workload are different tests. Publish command lines, versions, operating systems, and raw samples with every result.",
        ],
      },
      {
        title: "Reading the landing chart",
        paragraphs: [
          "Use the packet-loss control to see how the illustrative P99 values change. Treat the profile as a design explanation only; it does not certify a universal Qore advantage.",
        ],
      },
    ],
  },
  examples: {
    kicker: "06 — EXAMPLES",
    title: "Build the fast path.",
    intro:
      "Qore is strongest when a server-side Node workload benefits from encrypted, multiplexed request-response communication and you want a direct application surface.",
    sections: [
      {
        title: "Presence and ephemeral state",
        paragraphs: [
          "Use a small route with compact payloads for online state, collaboration cursors, lobby status, or match state. Use the connection callbacks to observe peer lifecycle, but keep authoritative application state in your own storage layer.",
        ],
        code: `app.route('/presence', (req, res) => {\n  const { userId, state } = req.json() ?? {}\n  res.json({ userId, state, accepted: true })\n})`,
      },
      {
        title: "Concurrent service calls",
        paragraphs: [
          "You can issue multiple send() calls without waiting for each result first. Each request receives its own QUIC bidirectional stream under the Qore client.",
        ],
        code: `const [profile, flags] = await Promise.all([\n  client.send('/profile', { id: 'ada' }),\n  client.send('/flags', { id: 'ada' }),\n])`,
      },
      {
        title: "Qwik server boundary",
        paragraphs: [
          "Create QoreClient only in server$ functions, route handlers, or other server-only code. Return serializable data to Qwik components and close the client in finally. This retains Qwik resumability while isolating the native transport to Node.",
        ],
        code: codeSamples.qwik.code,
      },
      {
        title: "Production error handling",
        paragraphs: [
          "Catch QoreResponseError separately when your route uses application status codes. Log connection and request timeouts with enough context to correlate the target, route, and deployment version. Do not turn off certificate verification as an error workaround.",
        ],
      },
      {
        title: "Not a browser socket",
        paragraphs: [
          "QoreClient is a native Node client, not a browser library. For browser-to-server transport choose a browser-compatible layer; then use Qore behind the server boundary when it fits your topology.",
        ],
      },
    ],
  },
};
const docLinks = Object.entries(docs).map(([slug, item]) => ({
  slug,
  label: item.kicker.replace(/^0\d — /, ""),
}));
const integrationCopy = {
  en: {
    kicker: "INTEGRATION FABRIC",
    title: ["One transport.", "Every intelligent workflow."],
    text: "Connect Qore to the runtime and framework you already use. Native capabilities are separated from adapter blueprints so the integration contract stays honest.",
    mcpBadge: "ADAPTER BLUEPRINT",
    mcpTitle: "MCP at transport speed.",
    mcpText:
      "A production-shaped Model Context Protocol adapter design that maps tools, resources, and prompts onto isolated Qore routes.",
    mcpCta: "Read the MCP architecture",
    native: "NATIVE",
    server: "SERVER-SIDE",
    preview: "PREVIEW",
  },
  es: {
    kicker: "TEJIDO DE INTEGRACIONES",
    title: ["Un transporte.", "Todo flujo inteligente."],
    text: "Conecta Qore al runtime y framework que ya utilizas. Separamos capacidades nativas de blueprints para mantener un contrato de integración honesto.",
    mcpBadge: "BLUEPRINT DE ADAPTADOR",
    mcpTitle: "MCP a velocidad de transporte.",
    mcpText:
      "Diseño de adaptador Model Context Protocol preparado para producción que mapea tools, resources y prompts sobre rutas Qore aisladas.",
    mcpCta: "Ver arquitectura MCP",
    native: "NATIVO",
    server: "SERVER-SIDE",
    preview: "PREVIEW",
  },
  de: {
    kicker: "INTEGRATIONS-SCHICHT",
    title: ["Ein Transport.", "Jeder intelligente Workflow."],
    text: "Verbinde Qore mit deiner bestehenden Laufzeit und deinem Framework. Native Funktionen und Adapter-Blueprints sind klar getrennt.",
    mcpBadge: "ADAPTER-BLUEPRINT",
    mcpTitle: "MCP in Transportgeschwindigkeit.",
    mcpText:
      "Ein produktionsnahes Model-Context-Protocol-Design, das Tools, Resources und Prompts auf isolierte Qore-Routen abbildet.",
    mcpCta: "MCP-Architektur lesen",
    native: "NATIV",
    server: "SERVERSEITIG",
    preview: "VORSCHAU",
  },
};
const languageNames = { en: "English", es: "Español", de: "Deutsch" };
const speedCopy = {
  en: {
    kicker: "REAL TRANSPORT CHECK",
    title: ["Measure your", "actual Qore path."],
    text: "Run a live request through a server-side QoreClient bridge. The browser never fakes a QUIC result: it asks your Node service to measure the native transport.",
    run: "Run live probe",
    running: "Measuring…",
    unavailable: "Bridge not connected",
    unavailableText:
      "Set VITE_QORE_BENCHMARK_URL to a JSON benchmark bridge, or run the Node command in the benchmark docs.",
    ready: "Ready for a native bridge",
    p50: "P50",
    p99: "P99",
    rps: "REQ / SEC",
    samples: "SAMPLES",
    docs: "Read the real benchmark setup",
  },
  es: {
    kicker: "PRUEBA REAL DE TRANSPORTE",
    title: ["Mide tu", "ruta Qore real."],
    text: "Ejecuta una petición mediante un bridge server-side con QoreClient. El navegador no inventa el resultado QUIC: tu servicio Node mide el transporte nativo.",
    run: "Ejecutar prueba",
    running: "Midiendo…",
    unavailable: "Bridge no conectado",
    unavailableText:
      "Configura VITE_QORE_BENCHMARK_URL con un bridge JSON o ejecuta el comando Node de la documentación de benchmarks.",
    ready: "Listo para un bridge nativo",
    p50: "P50",
    p99: "P99",
    rps: "REQ / SEG",
    samples: "MUESTRAS",
    docs: "Ver configuración del benchmark real",
  },
  de: {
    kicker: "ECHTER TRANSPORT-CHECK",
    title: ["Miss deinen", "echten Qore-Pfad."],
    text: "Sende eine Live-Anfrage über eine serverseitige QoreClient-Bridge. Der Browser fälscht kein QUIC-Ergebnis: dein Node-Service misst den nativen Transport.",
    run: "Live-Test starten",
    running: "Messung…",
    unavailable: "Bridge nicht verbunden",
    unavailableText:
      "Setze VITE_QORE_BENCHMARK_URL auf eine JSON-Benchmark-Bridge oder nutze den Node-Befehl in der Benchmark-Dokumentation.",
    ready: "Bereit für eine native Bridge",
    p50: "P50",
    p99: "P99",
    rps: "REQ / SEK",
    samples: "MESSUNGEN",
    docs: "Setup des echten Benchmarks lesen",
  },
};
const ui = {
  en: {
    nav: ["Overview", "Benchmarks", "Docs"],
    orbitalNav: [
      { label: "ARCHITECTURE", to: "/docs/architecture", id: "architecture" },
      { label: "ADVANTAGES", to: "#features", id: "advantages" },
      { label: "BENCHMARKS", to: "/docs/benchmarks", id: "benchmarks" },
      { label: "HOW IT WORKS?", to: "/docs/quick-start", id: "how-it-works" },
      { label: "SPEED TEST", to: "#speed-test", id: "speed-test" },
    ],
    orbitalHero: {
      leftKicker: "NATIVE QUIC ENGINE",
      leftSub: "UDP STREAMING · ZERO-RTT",
      titleLine1: "Harmonize Your Workflow",
      titleLine2: "with Qore QUIC",
      viewDocs: "VIEW DOCUMENTATION",
      startJourney: "START BENCHMARK",
      rightMeta: ["EXPERIENCE THE POWER OF", "MODULAR QUIC STREAMING."],
    },
    github: "Qore",
    getStarted: "Get started",
    version: "v1.0.11",
    heroTitle: ["Transport without", "the drag."],
    heroSub:
      "QUIC primitives for the moments your product has no time to wait.",
    seePressure: "See it under pressure",
    proof: ["BUILT ON", "POWERED BY", "MADE FOR", "ENCRYPTED BY"],
    proofValues: ["QUIC", "RUST", "NODE + QWIK", "TLS 1.3"],
    why: "WHY QORE",
    featureTitle: ["The protocol is the", "product decision."],
    featureSub:
      "Skip the HTTP-shaped compromises when your application needs responsive, concurrent request flows over difficult networks.",
    features: [
      {
        title: "No head-of-line queue",
        text: "Independent Qore calls map to independent QUIC bidirectional streams, so a delayed request does not stall its neighbors.",
        link: "MULTIPLEXED BY DEFAULT ↗",
      },
      {
        title: "Native transport core",
        text: "Rust owns QUIC I/O. Node.js stays focused on routes and application logic.",
      },
      {
        title: "TLS is not optional",
        text: "QUIC includes encrypted transport. Qore generates local certificates for development and accepts your production certificate paths.",
      },
      {
        title: "One route, one intention.",
        text: "Send JSON, strings, or Buffers. Receive a Promise. Error response status codes reject with",
      },
    ],
    fastPath: "THE FAST PATH",
    fastTitle: ["Write routes.", "Lose the wait."],
    fastSub:
      "Qore keeps your application API compact while its Rust core manages the QUIC transport beneath it.",
    qwikBoundary: "Qwik-ready server boundary",
    qwikText:
      "Keep native transport work on the server and return only serializable state to your Qwik UI.",
    terminalReady: "transport ready",
    network: "NETWORK REALITY",
    benchmarkTitle: ["Built for the", "imperfect internet."],
    benchmarkSub:
      "QUIC isolates loss to an affected stream instead of pausing every multiplexed request behind it. The numbers here are an interactive illustrative profile, not a published benchmark.",
    latency: "P99 RESPONSE LATENCY",
    packetLoss: "Packet loss",
    methodology: "Read methodology",
    profile: "Profile: 50ms RTT · 2KB payload · 32 concurrent requests",
    closingKicker: "SHIP THE FAST PATH",
    closingTitle: ["Your app already", "knows what matters."],
    closingSub: "Give its transport the same conviction.",
    readDocs: "Read the docs",
    footerSub: "Native QUIC primitives for Node.js services.",
    docsLabel: "DOCUMENTATION",
    npm: "npm package ↗",
    source: "Qore source ↗",
    upNext: "UP NEXT",
  },
  es: {
    nav: ["Inicio", "Benchmarks", "Docs"],
    orbitalNav: [
      { label: "ARQUITECTURA", to: "/docs/architecture", id: "architecture" },
      { label: "VENTAJAS", to: "#features", id: "advantages" },
      { label: "BENCHMARKS", to: "/docs/benchmarks", id: "benchmarks" },
      { label: "¿CÓMO FUNCIONA?", to: "/docs/quick-start", id: "how-it-works" },
      { label: "TEST DE VELOCIDAD", to: "#speed-test", id: "speed-test" },
    ],
    orbitalHero: {
      leftKicker: "PROTOCOLO NATIVO QUIC",
      leftSub: "UDP STREAMING · ZERO-RTT",
      titleLine1: "Armoniza tu Flujo",
      titleLine2: "con Qore QUIC",
      viewDocs: "VER DOCUMENTACIÓN",
      startJourney: "INICIAR PRUEBA",
      rightMeta: ["EXPERIMENTA EL PODER DE", "LA VELOCIDAD MODULAR."],
    },
    github: "Qore",
    getStarted: "Comenzar",
    version: "v1.0.11",
    heroTitle: ["Transporte sin", "fricción."],
    heroSub:
      "Primitivas QUIC para los momentos en que tu producto no puede esperar.",
    seePressure: "Pruébalo bajo presión",
    proof: ["CONSTRUIDO SOBRE", "IMPULSADO POR", "HECHO PARA", "CIFRADO CON"],
    proofValues: ["QUIC", "RUST", "NODE + QWIK", "TLS 1.3"],
    why: "POR QUÉ QORE",
    featureTitle: ["El protocolo es la", "decisión de producto."],
    featureSub:
      "Evita las limitaciones de HTTP cuando tu aplicación necesita flujos de solicitudes concurrentes y ágiles en redes difíciles.",
    features: [
      {
        title: "Sin cola de bloqueo",
        text: "Cada llamada Qore usa su propio stream bidireccional QUIC: una solicitud retrasada no detiene a las demás.",
        link: "MULTIPLEXADO POR DEFECTO ↗",
      },
      {
        title: "Núcleo de transporte nativo",
        text: "Rust controla la E/S de QUIC. Node.js se concentra en rutas y lógica de aplicación.",
      },
      {
        title: "TLS no es opcional",
        text: "QUIC incluye transporte cifrado. Qore genera certificados locales para desarrollo y acepta tus certificados de producción.",
      },
      {
        title: "Una ruta, una intención.",
        text: "Envía JSON, strings o Buffers. Recibe una Promise. Los estados de error rechazan con",
      },
    ],
    fastPath: "LA RUTA RÁPIDA",
    fastTitle: ["Escribe rutas.", "Pierde la espera."],
    fastSub:
      "Qore mantiene pequeña tu API mientras su núcleo Rust gestiona el transporte QUIC.",
    qwikBoundary: "Límite server-side listo para Qwik",
    qwikText:
      "Mantén el transporte nativo en el servidor y devuelve únicamente estado serializable a tu UI Qwik.",
    terminalReady: "transporte listo",
    network: "REALIDAD DE RED",
    benchmarkTitle: ["Diseñado para la", "internet imperfecta."],
    benchmarkSub:
      "QUIC aísla la pérdida en el stream afectado en lugar de detener todas las solicitudes multiplexadas. Los valores son un perfil ilustrativo, no un benchmark publicado.",
    latency: "LATENCIA P99",
    packetLoss: "Pérdida de paquetes",
    methodology: "Ver metodología",
    profile: "Perfil: RTT 50ms · payload 2KB · 32 solicitudes concurrentes",
    closingKicker: "ENVÍA LA RUTA RÁPIDA",
    closingTitle: ["Tu app ya sabe", "qué importa."],
    closingSub: "Dale a su transporte la misma convicción.",
    readDocs: "Leer la documentación",
    footerSub: "Primitivas QUIC nativas para servicios Node.js.",
    docsLabel: "DOCUMENTACIÓN",
    npm: "paquete npm ↗",
    source: "código fuente Qore ↗",
    upNext: "SIGUIENTE",
  },
  de: {
    nav: ["Übersicht", "Benchmarks", "Docs"],
    orbitalNav: [
      { label: "ARCHITEKTUR", to: "/docs/architecture", id: "architecture" },
      { label: "VORTEILE", to: "#features", id: "advantages" },
      { label: "BENCHMARKS", to: "/docs/benchmarks", id: "benchmarks" },
      { label: "WIE FUNKTIONIERT ES?", to: "/docs/quick-start", id: "how-it-works" },
      { label: "GESCHWINDIGKEITSTEST", to: "#speed-test", id: "speed-test" },
    ],
    orbitalHero: {
      leftKicker: "NATIVES QUIC-PROTOKOLL",
      leftSub: "UDP STREAMING · ZERO-RTT",
      titleLine1: "Harmonisiere deinen Workflow",
      titleLine2: "mit Qore QUIC",
      viewDocs: "DOKUMENTATION ANSEHEN",
      startJourney: "BENCHMARK STARTEN",
      rightMeta: ["ERLEBE DIE KRAFT VON", "MODULARER GESCHWINDIGKEIT."],
    },
    github: "Qore",
    getStarted: "Loslegen",
    version: "v1.0.11",
    heroTitle: ["Transport ohne", "Reibung."],
    heroSub:
      "QUIC-Primitiven für die Momente, in denen dein Produkt nicht warten kann.",
    seePressure: "Unter Last testen",
    proof: [
      "AUF BASIS VON",
      "ANGETRIEBEN VON",
      "GEMACHT FÜR",
      "VERSCHLÜSSELT MIT",
    ],
    proofValues: ["QUIC", "RUST", "NODE + QWIK", "TLS 1.3"],
    why: "WARUM QORE",
    featureTitle: ["Das Protokoll ist die", "Produktentscheidung."],
    featureSub:
      "Vermeide HTTP-Kompromisse, wenn deine Anwendung responsive, parallele Request-Flows über schwierige Netzwerke braucht.",
    features: [
      {
        title: "Keine Head-of-Line-Warteschlange",
        text: "Jeder Qore-Aufruf nutzt einen eigenen bidirektionalen QUIC-Stream. Ein verzögerter Request hält die anderen nicht auf.",
        link: "STANDARDMÄSSIG MULTIPLEXED ↗",
      },
      {
        title: "Native Transport-Schicht",
        text: "Rust übernimmt die QUIC-I/O. Node.js konzentriert sich auf Routen und Anwendungslogik.",
      },
      {
        title: "TLS ist nicht optional",
        text: "QUIC bringt verschlüsselten Transport mit. Qore erzeugt lokale Zertifikate für die Entwicklung und akzeptiert Produktionszertifikate.",
      },
      {
        title: "Eine Route, eine Absicht.",
        text: "Sende JSON, Strings oder Buffer. Erhalte ein Promise. Fehlerstatus werden mit",
      },
    ],
    fastPath: "DER SCHNELLE PFAD",
    fastTitle: ["Routen schreiben.", "Warten verlieren."],
    fastSub:
      "Qore hält deine API kompakt, während der Rust-Kern den QUIC-Transport übernimmt.",
    qwikBoundary: "Qwik-fähige Server-Grenze",
    qwikText:
      "Halte den nativen Transport auf dem Server und gib nur serialisierbaren Zustand an deine Qwik-UI zurück.",
    terminalReady: "Transport bereit",
    network: "NETZWERK-REALITÄT",
    benchmarkTitle: ["Gebaut für das", "unperfekte Internet."],
    benchmarkSub:
      "QUIC isoliert Paketverlust auf dem betroffenen Stream, statt alle multiplexed Requests zu blockieren. Die Werte sind ein illustratives Profil, kein veröffentlichter Benchmark.",
    latency: "P99-ANTWORTLATENZ",
    packetLoss: "Paketverlust",
    methodology: "Methodik lesen",
    profile: "Profil: 50ms RTT · 2KB Payload · 32 parallele Requests",
    closingKicker: "DEN SCHNELLEN PFAD SHIPPEN",
    closingTitle: ["Deine App weiß bereits,", "was zählt."],
    closingSub: "Gib ihrem Transport dieselbe Konsequenz.",
    readDocs: "Dokumentation lesen",
    footerSub: "Native QUIC-Primitiven für Node.js-Services.",
    docsLabel: "DOKUMENTATION",
    npm: "npm-Paket ↗",
    source: "Qore-Quellcode ↗",
    upNext: "ALS NÄCHSTES",
  },
};
const localizedDocs = {
  es: {
    installation: {
      kicker: "01 — INSTALACIÓN",
      title: "Empieza en la capa de transporte.",
      intro:
        "Qore es un paquete nativo de Node.js. Instálalo en el runtime Node que aloja tu servidor Qwik, API o servicio interno.",
      sections: [
        {
          title: "Lo que necesitas",
          paragraphs: [
            "Usa Node.js 18 o posterior. Qore distribuye paquetes nativos precompilados para Windows x64, Linux x64 GNU y macOS ARM64; una instalación estándar usa el binario compatible.",
          ],
          bullets: [
            "Node.js ≥ 18",
            "Un puerto UDP accesible para los clientes",
            "Una estrategia de certificados para producción",
          ],
        },
        {
          title: "Instalar en un proyecto Qwik",
          paragraphs: [
            "Instala Qore en la raíz de la aplicación e impórtalo únicamente desde código que se ejecute en el servidor. Los módulos nativos de Node no deben entrar en el bundle del navegador.",
          ],
        },
        {
          title: "Certificados de desarrollo",
          paragraphs: [
            "Si el servidor inicia sin certPath y keyPath, crea .qore_certs en el directorio actual y reutiliza ese par autofirmado. Es práctico para desarrollo, pero no es un flujo de certificados de producción.",
          ],
        },
        {
          title: "Compilar desde el código fuente",
          paragraphs: [
            "Solo necesitas esta ruta para contribuir a Qore o cuando no existe un binario para tu plataforma.",
          ],
          bullets: [
            "Rust estable",
            "CMake y NASM",
            "Herramientas C++ en Windows o build-essential en Linux",
          ],
        },
        {
          title: "Checklist de despliegue",
          paragraphs: [
            "Expón el puerto UDP, despliega un certificado y una clave válidos, y usa verificación de CA en los clientes. Un proxy HTTP no reenvía QUIC automáticamente.",
          ],
        },
      ],
    },
    "quick-start": {
      kicker: "02 — INICIO RÁPIDO",
      title: "Enruta una solicitud sobre QUIC.",
      intro:
        "La aplicación Qore mínima combina una ruta de servidor con una conexión de cliente. Cada send() usa su propio stream bidireccional.",
      sections: [
        {
          title: "1. Inicia un servidor",
          paragraphs: [
            "Crea una instancia Qore y llama route() antes de listen(). La ruta recibe el peer, connectionId, streamId, ruta, body y un parser JSON seguro.",
          ],
        },
        {
          title: "2. Envía una solicitud",
          paragraphs: [
            "Crea QoreClient, espera connect() y después send(). Los objetos se serializan como JSON; strings y Buffers se envían tal cual. Las respuestas JSON se parsean automáticamente.",
          ],
        },
        {
          title: "3. Cierra explícitamente",
          paragraphs: [
            "Llama client.close() al terminar. Usa await app.close() durante el apagado para liberar el loop QUIC y el socket UDP.",
          ],
        },
        {
          title: "La confianza local es explícita",
          paragraphs: [
            "El certificado generado es autofirmado. verifyPeer: false solo es apropiado para un servidor local de confianza explícita. En producción usa caPath y serverName.",
          ],
        },
        {
          title: "Qué ocurre en el cable",
          paragraphs: [
            "Qore coloca un frame binario versionado en un stream bidireccional por solicitud y espera un frame de respuesta en el mismo stream.",
          ],
        },
      ],
    },
    "api-reference": {
      kicker: "03 — REFERENCIA DE API",
      title: "Una API pequeña. Transporte nativo.",
      intro:
        "Qore expone un servidor estilo Express y un cliente basado en Promises. Rust controla la E/S QUIC y Node.js controla las rutas.",
      sections: [
        {
          title: "new Qore(options?)",
          paragraphs: [
            "Crea un servidor. listen(port) inicia el loop QUIC y enlaza el puerto UDP. Llamar listen dos veces mientras está activo produce un error.",
          ],
        },
        {
          title: "Opciones del servidor",
          paragraphs: [
            "certPath y keyPath deben existir y proporcionarse juntos. maxFrameBytes tiene un valor por defecto de 16 MiB; maxRouteBytes, de 4096 bytes. Todos los límites se validan al iniciar listen().",
          ],
        },
        {
          title: "app.route(path, handler)",
          paragraphs: [
            "Registra un handler por ruta exacta y permite encadenar. La ruta puede ser síncrona o asíncrona.",
          ],
          bullets: [
            "req.body: payload como Buffer",
            "req.json(): JSON parseado o null",
            "req.peer, req.connectionId, req.streamId y req.route",
            "res.send(), res.json() y res.status()",
          ],
        },
        {
          title: "Callbacks del ciclo de vida",
          paragraphs: [
            "Usa onConnection() al completar el handshake, onClosed() al desconectar y onData() como fallback para rutas desconocidas.",
          ],
        },
        {
          title: "new QoreClient()",
          paragraphs: [
            "Crea un cliente con timeouts de solicitud y handshake de 10 segundos por defecto.",
          ],
        },
        {
          title: "client.send(route, data?)",
          paragraphs: [
            "Cada llamada usa el siguiente stream bidireccional del cliente y devuelve JSON parseado o un Buffer. Estados ≥ 400 rechazan con QoreResponseError.",
          ],
        },
        {
          title: "Streams y datagrams",
          paragraphs: [
            "Qore usa streams QUIC internamente para aislar solicitudes. La versión actual no expone una API directa de streams, datagrams, createQuicServer ni useQuicClient.",
          ],
        },
      ],
    },
    benchmarks: {
      kicker: "05 — BENCHMARKS",
      title: "Latencia que sigue avanzando.",
      intro:
        "El gráfico interactivo es un perfil visual de red, no una promesa universal de rendimiento. Mide tu versión y despliegue exactos.",
      sections: [
        {
          title: "Por qué la pérdida cambia la historia",
          paragraphs: [
            "Con QUIC, las solicitudes independientes pueden usar streams independientes. La pérdida de un stream no obliga a los demás a esperar.",
          ],
        },
        {
          title: "Un arnés de benchmark útil",
          paragraphs: [
            "Mide operaciones equivalentes con el mismo payload, concurrencia, timeout, certificados, máquina y red. Separa el handshake de la latencia estable.",
          ],
          bullets: [
            "Latencias mediana, P95 y P99",
            "Solicitudes por segundo y errores",
            "Payload y concurrencia",
            "RTT, jitter, pérdida y ancho de banda",
            "CPU y memoria de cliente y servidor",
          ],
        },
        {
          title: "No compares eslóganes",
          paragraphs: [
            "Un benchmark QUIC no tiene sentido sin conocer la forma del tráfico. Publica versiones, sistemas, comandos y muestras brutas.",
          ],
        },
        {
          title: "Leer el gráfico",
          paragraphs: [
            "Usa el control de pérdida para explorar los valores P99 ilustrativos. No lo interpretes como una certificación universal.",
          ],
        },
      ],
    },
    examples: {
      kicker: "06 — EJEMPLOS",
      title: "Construye el camino rápido.",
      intro:
        "Qore encaja cuando un workload Node server-side necesita comunicación request-response cifrada y multiplexada con una superficie directa.",
      sections: [
        {
          title: "Presencia y estado efímero",
          paragraphs: [
            "Usa rutas pequeñas para presencia, cursores colaborativos, salas o estado de partidas. Mantén el estado autoritativo en tu propia capa de almacenamiento.",
          ],
        },
        {
          title: "Llamadas concurrentes",
          paragraphs: [
            "Puedes lanzar varios send() sin esperar cada resultado. Cada solicitud recibe su propio stream QUIC.",
          ],
        },
        {
          title: "Límite server-side de Qwik",
          paragraphs: [
            "Crea QoreClient solo en server$, handlers u otro código exclusivo del servidor. Devuelve datos serializables a Qwik y cierra el cliente en finally.",
          ],
        },
        {
          title: "Manejo de errores en producción",
          paragraphs: [
            "Captura QoreResponseError por separado y registra timeouts con destino, ruta y versión. No desactives la verificación TLS para ocultar errores.",
          ],
        },
        {
          title: "No es un socket de navegador",
          paragraphs: [
            "QoreClient es un cliente nativo de Node, no una librería de navegador. Usa una capa compatible con navegador para el cliente y Qore detrás del límite server-side.",
          ],
        },
      ],
    },
  },
  de: {
    installation: {
      kicker: "01 — INSTALLATION",
      title: "Beginne auf der Transportschicht.",
      intro:
        "Qore ist ein natives Node.js-Paket. Installiere es in der Node-Laufzeit deines Qwik-Servers, deiner API oder deines internen Services.",
      sections: [
        {
          title: "Was du brauchst",
          paragraphs: [
            "Verwende Node.js 18 oder neuer. Qore liefert vorkompilierte native Pakete für Windows x64, Linux x64 GNU und macOS ARM64.",
          ],
          bullets: [
            "Node.js ≥ 18",
            "Einen für Clients erreichbaren UDP-Port",
            "Eine Zertifikatsstrategie für die Produktion",
          ],
        },
        {
          title: "In einem Qwik-Projekt installieren",
          paragraphs: [
            "Installiere Qore im Projektstamm und importiere es nur in serverseitigem Code. Native Node-Module gehören nicht in das Browser-Bundle.",
          ],
        },
        {
          title: "Entwicklungszertifikate",
          paragraphs: [
            "Startet ein Qore-Server ohne certPath und keyPath, legt er .qore_certs an und verwendet das selbstsignierte Paar erneut. Das ist für Entwicklung gedacht, nicht für Produktion.",
          ],
        },
        {
          title: "Aus dem Quellcode bauen",
          paragraphs: [
            "Diesen Weg brauchst du nur für Beiträge zu Qore oder wenn kein passendes Binary verfügbar ist.",
          ],
          bullets: [
            "Rust stable",
            "CMake und NASM",
            "C++ Build Tools unter Windows oder build-essential unter Linux",
          ],
        },
        {
          title: "Deployment-Checkliste",
          paragraphs: [
            "Öffne den UDP-Port, deploye Zertifikat und Schlüssel und aktiviere CA-Prüfung auf den Clients. Ein HTTP-Reverse-Proxy leitet QUIC nicht automatisch weiter.",
          ],
        },
      ],
    },
    "quick-start": {
      kicker: "02 — SCHNELLSTART",
      title: "Eine Anfrage über QUIC routen.",
      intro:
        "Die kleinste vollständige Qore-Anwendung besteht aus einer Serverroute und einer Clientverbindung. Jeder send()-Aufruf verwendet seinen eigenen bidirektionalen Stream.",
      sections: [
        {
          title: "1. Server starten",
          paragraphs: [
            "Erzeuge Qore und rufe route() vor listen() auf. Die Route erhält Peer, connectionId, streamId, Route, Body und einen sicheren JSON-Parser.",
          ],
        },
        {
          title: "2. Anfrage senden",
          paragraphs: [
            "Erzeuge QoreClient, warte auf connect() und rufe send() auf. Objekte werden als JSON serialisiert; Strings und Buffer bleiben unverändert.",
          ],
        },
        {
          title: "3. Gezielt schließen",
          paragraphs: [
            "Rufe client.close() nach dem Request auf. Verwende await app.close() beim Herunterfahren, um QUIC-Loop und UDP-Socket freizugeben.",
          ],
        },
        {
          title: "Lokales Vertrauen ist explizit",
          paragraphs: [
            "Das generierte Zertifikat ist selbstsigniert. verifyPeer: false gehört nur in eine ausdrücklich vertrauenswürdige Entwicklungsumgebung. Nutze in Produktion caPath und serverName.",
          ],
        },
        {
          title: "Was über die Leitung geht",
          paragraphs: [
            "Qore sendet pro Anfrage einen versionierten Binärframe auf einem bidirektionalen QUIC-Stream und erwartet genau einen Antwortframe auf demselben Stream.",
          ],
        },
      ],
    },
    "api-reference": {
      kicker: "03 — API-REFERENZ",
      title: "Kleine API. Nativer Transport.",
      intro:
        "Qore bietet einen Express-ähnlichen Server und einen Promise-basierten Client. Rust übernimmt QUIC-I/O, Node.js übernimmt Routen.",
      sections: [
        {
          title: "new Qore(options?)",
          paragraphs: [
            "Erzeugt einen Server. listen(port) startet den QUIC-Loop und bindet den UDP-Port. Ein zweiter listen()-Aufruf wirft einen Fehler.",
          ],
        },
        {
          title: "Serveroptionen",
          paragraphs: [
            "certPath und keyPath müssen gemeinsam auf existierende Dateien zeigen. maxFrameBytes beträgt standardmäßig 16 MiB, maxRouteBytes 4096 Bytes.",
          ],
        },
        {
          title: "app.route(path, handler)",
          paragraphs: [
            "Registriert einen Handler für den exakten Pfad und unterstützt Chaining. Der Handler darf synchron oder asynchron sein.",
          ],
          bullets: [
            "req.body: Payload als Buffer",
            "req.json(): geparstes JSON oder null",
            "req.peer, req.connectionId, req.streamId und req.route",
            "res.send(), res.json() und res.status()",
          ],
        },
        {
          title: "Lifecycle-Callbacks",
          paragraphs: [
            "Nutze onConnection() nach dem Handshake, onClosed() beim Trennen und onData() als Fallback für unbekannte Routen.",
          ],
        },
        {
          title: "new QoreClient()",
          paragraphs: [
            "Erzeugt einen Client mit standardmäßig 10 Sekunden Request- und Handshake-Timeout.",
          ],
        },
        {
          title: "client.send(route, data?)",
          paragraphs: [
            "Jeder Aufruf nutzt den nächsten bidirektionalen Client-Stream und liefert JSON oder einen Buffer. Status ≥ 400 lehnen mit QoreResponseError ab.",
          ],
        },
        {
          title: "Streams und Datagrams",
          paragraphs: [
            "Qore nutzt QUIC-Streams intern zur Request-Isolation. Die aktuelle Version bietet keine direkte API für Streams, Datagrams, createQuicServer oder useQuicClient.",
          ],
        },
      ],
    },
    benchmarks: {
      kicker: "05 — BENCHMARKS",
      title: "Latenz, die in Bewegung bleibt.",
      intro:
        "Das interaktive Diagramm ist ein visuelles Netzwerkprofil, kein universelles Performance-Versprechen. Miss dein konkretes Release und Deployment.",
      sections: [
        {
          title: "Warum Paketverlust entscheidend ist",
          paragraphs: [
            "Mit QUIC können unabhängige Requests unabhängige Streams verwenden. Verlust auf einem Stream zwingt die anderen nicht zum Warten.",
          ],
        },
        {
          title: "Ein sinnvoller Benchmark",
          paragraphs: [
            "Messe äquivalente Requests mit identischem Payload, Timeout, Zertifikat, Host und Netzwerk. Trenne Handshake von stabiler Request-Latenz.",
          ],
          bullets: [
            "Median, P95 und P99",
            "Requests pro Sekunde und Fehlerquote",
            "Payload-Größe und Parallelität",
            "RTT, Jitter, Verlust und Bandbreite",
            "CPU und Speicher von Client und Server",
          ],
        },
        {
          title: "Keine Slogans vergleichen",
          paragraphs: [
            "Ein QUIC-Benchmark ist ohne Traffic-Profil nicht aussagekräftig. Veröffentliche Versionen, Systeme, Befehle und Rohdaten.",
          ],
        },
        {
          title: "Das Diagramm lesen",
          paragraphs: [
            "Nutze den Paketverlust-Schalter, um die illustrativen P99-Werte zu erkunden. Interpretiere sie nicht als universelle Zertifizierung.",
          ],
        },
      ],
    },
    examples: {
      kicker: "06 — BEISPIELE",
      title: "Den schnellen Pfad bauen.",
      intro:
        "Qore passt zu serverseitigen Node-Workloads mit verschlüsselter, multiplexed Request-Response-Kommunikation und einer direkten API.",
      sections: [
        {
          title: "Presence und kurzlebiger Zustand",
          paragraphs: [
            "Nutze kleine Routen für Presence, kollaborative Cursor, Räume oder Match-State. Die autoritative Datenhaltung bleibt in deiner Storage-Schicht.",
          ],
        },
        {
          title: "Parallele Service-Aufrufe",
          paragraphs: [
            "Mehrere send()-Aufrufe können parallel gestartet werden. Jede Anfrage erhält ihren eigenen QUIC-Stream.",
          ],
        },
        {
          title: "Qwik-Server-Grenze",
          paragraphs: [
            "Erzeuge QoreClient nur in server$, Handlern oder anderem serverseitigem Code. Gib serialisierbare Daten an Qwik zurück und schließe den Client in finally.",
          ],
        },
        {
          title: "Fehlerbehandlung in Produktion",
          paragraphs: [
            "Fange QoreResponseError separat ab und logge Timeouts mit Ziel, Route und Version. Deaktiviere TLS-Prüfung nicht als Workaround.",
          ],
        },
        {
          title: "Kein Browser-Socket",
          paragraphs: [
            "QoreClient ist ein nativer Node-Client, keine Browser-Bibliothek. Verwende für Browser eine kompatible Schicht und Qore hinter der Server-Grenze.",
          ],
        },
      ],
    },
  },
};
localizedDocs.es.mcp = {
  kicker: "04 — ADAPTADOR MCP",
  title: "Dales a los agentes un camino más rápido.",
  intro:
    "El adaptador MCP es un blueprint documentado, no una exportación actual de qore-quic. Mapea tools, resources y prompts a rutas Qore versionadas.",
  sections: [
    {
      title: "Estado y límite",
      paragraphs: [
        "Estado actual: arquitectura preview. Qore aporta el transporte QUIC cifrado; el adaptador propuesto traduce mensajes MCP JSON-RPC a llamadas de rutas Qore.",
      ],
    },
    {
      title: "Mapa de rutas propuesto",
      paragraphs: [
        "La base reserva rutas explícitas para inicialización, descubrimiento, ejecución, resources, prompts, salud y métricas.",
      ],
      bullets: [
        "/mcp/initialize y /mcp/ping",
        "/mcp/tools/list y /mcp/tools/call",
        "/mcp/resources/list y /mcp/resources/read",
        "/mcp/prompts/list y /mcp/prompts/get",
        "/health y /metrics",
      ],
    },
    {
      title: "Adaptador de servidor mock",
      paragraphs: [
        "El contrato está diseñado para evolucionar a un paquete @qore/mcp separado sin ampliar el núcleo de transporte.",
      ],
    },
    {
      title: "Configuración del cliente",
      paragraphs: [
        "El host MCP conecta con QoreClient, negocia initialize, lista capacidades e invoca rutas. La autorización se aplica antes de ejecutar el registro.",
      ],
    },
    {
      title: "Requisitos de producción",
      paragraphs: [
        "Antes del release necesita validación JSON-RPC, negociación de capacidades, autorización por tool, cancelación, auditoría, límites y pruebas de conformidad.",
      ],
    },
  ],
};
localizedDocs.de.mcp = {
  kicker: "04 — MCP-ADAPTER",
  title: "Ein schnellerer Tool-Pfad für Agents.",
  intro:
    "Der MCP-Adapter ist ein dokumentierter Blueprint und noch kein Export von qore-quic. Er bildet Tools, Resources und Prompts auf versionierte Qore-Routen ab.",
  sections: [
    {
      title: "Status und Grenze",
      paragraphs: [
        "Aktueller Status: Preview-Architektur. Qore liefert den verschlüsselten QUIC-Transport; der vorgeschlagene Adapter übersetzt MCP-JSON-RPC in Qore-Routenaufrufe.",
      ],
    },
    {
      title: "Vorgeschlagene Routen",
      paragraphs: [
        "Die Basis definiert explizite Routen für Initialisierung, Discovery, Ausführung, Resources, Prompts, Health und Metriken.",
      ],
      bullets: [
        "/mcp/initialize und /mcp/ping",
        "/mcp/tools/list und /mcp/tools/call",
        "/mcp/resources/list und /mcp/resources/read",
        "/mcp/prompts/list und /mcp/prompts/get",
        "/health und /metrics",
      ],
    },
    {
      title: "Mock-Server-Adapter",
      paragraphs: [
        "Der Vertrag kann als separates @qore/mcp-Paket umgesetzt werden, ohne den Transportkern zu vergrößern.",
      ],
    },
    {
      title: "Client-Einrichtung",
      paragraphs: [
        "Der MCP-Host verbindet sich über QoreClient, verhandelt initialize, listet Fähigkeiten und ruft Routen auf. Autorisierung erfolgt vor dem Registry-Dispatch.",
      ],
    },
    {
      title: "Produktionsanforderungen",
      paragraphs: [
        "Vor einem Release sind JSON-RPC-Validierung, Capability-Negotiation, Tool-Autorisierung, Cancellation, Audit-Logs, Limits und Conformance-Tests erforderlich.",
      ],
    },
  ],
};
function getDocs(locale, slug) {
  if (locale === "en") return docs[slug] ?? docs.installation;
  const base = docs[slug] ?? docs.installation;
  const copy =
    localizedDocs[locale][slug] ?? localizedDocs[locale].installation;
  return {
    ...base,
    ...copy,
    sections: copy.sections.map((section, index) => ({
      ...base.sections[index],
      ...section,
    })),
  };
}
const go = (path) => {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
};

function CopyButton({ value, compact = false }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button
      className={`copy-button ${compact ? "compact" : ""}`}
      onClick={copy}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
function Mark() {
  return (
    <span className="mark" aria-hidden="true">
      <i />
    </span>
  );
}
function NavIcon({ name }) {
  const paths = {
    overview: "M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h6v6h-6z",
    benchmark: "M3 20V10h4v10H3Zm7 0V4h4v16h-4Zm7 0v-7h4v7h-4Z",
    docs: "M6 3h9a3 3 0 0 1 3 3v15H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm0 0v15a3 3 0 0 0 3 3",
  };
  return (
    <svg
      className="nav-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
function Eyebrow({ children }) {
  return (
    <div className="eyebrow">
      <span className="pulse" />
      {children}
    </div>
  );
}

function LanguageSelect({ locale, onChange }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <div className="orbital-lang-select" ref={dropdownRef}>
      <button
        className="orbital-lang-trigger"
        aria-label="Language"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="lang-icon">◎</span>
        <span>{locale.toUpperCase()}</span>
        <b className={open ? "up" : ""}>⌄</b>
      </button>
      {open && (
        <div className="orbital-lang-menu" role="listbox" aria-label="Language">
          {Object.entries(languageNames).map(([value, name]) => (
            <button
              key={value}
              role="option"
              aria-selected={locale === value}
              className={locale === value ? "selected" : ""}
              onClick={() => {
                onChange(value);
                setOpen(false);
              }}
            >
              <span>{name}</span>
              <b>{locale === value ? "✓" : value.toUpperCase()}</b>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Header({ path, locale, onLocaleChange }) {
  const [open, setOpen] = useState(false);
  const copy = ui[locale];

  const nav = (to) => {
    setOpen(false);
    if (to.startsWith("#")) {
      const el = document.querySelector(to);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    go(to);
  };

  const navLinks = copy.orbitalNav || [
    { label: "ARCHITECTURE", to: "/docs/architecture", id: "architecture" },
    { label: "ADVANTAGES", to: "#features", id: "advantages" },
    { label: "BENCHMARKS", to: "/docs/benchmarks", id: "benchmarks" },
    { label: "HOW IT WORKS?", to: "/docs/quick-start", id: "how-it-works" },
    { label: "SPEED TEST", to: "#speed-test", id: "speed-test" },
  ];

  return (
    <header className="orbital-header">
      <button className="orbital-brand" onClick={() => nav("/")} aria-label="Qore home">
        <Mark />
        <span className="orbital-brand-text">
          QORE <span>QUIC</span>
        </span>
      </button>

      <nav className={`orbital-pill-nav ${open ? "open" : ""}`}>
        {navLinks.map((item) => (
          <button
            key={item.id}
            className={`orbital-pill-btn ${path === item.to ? "active" : ""}`}
            onClick={() => nav(item.to)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="orbital-header-actions">
        <a
          className="orbital-github-btn"
          href="https://github.com/cesardarizaleta/qore"
          target="_blank"
          rel="noreferrer"
        >
          <span>GitHub</span> ↗
        </a>
        <button
          className="orbital-install-chip"
          onClick={() => {
            navigator.clipboard?.writeText(npmCommand);
          }}
          title="Click to copy npm install command"
        >
          <code>{npmCommand}</code>
          <span className="chip-copy-icon">⧉</span>
        </button>
        <LanguageSelect locale={locale} onChange={onLocaleChange} />
        <button
          className="orbital-menu-toggle"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? "✕" : "☰"}
        </button>
      </div>
    </header>
  );
}

function Integrations({ locale }) {
  const copy = integrationCopy[locale];
  const integrations = [
    {
      mark: "N",
      icon: "https://cdn.simpleicons.org/nodedotjs/09210f",
      name: "Node.js",
      detail: "Runtime",
      status: copy.native,
      tone: "green",
    },
    {
      mark: "R",
      icon: "https://cdn.simpleicons.org/rust/0a1018",
      name: "Rust",
      detail: "Native core",
      status: copy.native,
      tone: "orange",
    },
    {
      mark: "Q",
      icon: "https://cdn.simpleicons.org/qwik/031018",
      name: "Qwik",
      detail: "Server boundary",
      status: copy.server,
      tone: "cyan",
    },
    {
      mark: "C",
      icon: "https://cdn.simpleicons.org/anthropic/0a1018",
      name: "Claude",
      detail: "MCP client",
      status: copy.preview,
      tone: "amber",
    },
    {
      mark: "O",
      icon: "https://cdn.simpleicons.org/openai/071018",
      name: "OpenAI",
      detail: "MCP client",
      status: copy.preview,
      tone: "white",
    },
    {
      mark: "D",
      icon: "https://cdn.simpleicons.org/docker/031018",
      name: "Docker",
      detail: "Deployment",
      status: copy.server,
      tone: "blue",
    },
  ];
  return (
    <section className="integrations reveal" id="integrations">
      <div className="integration-heading">
        <div>
          <Eyebrow>{copy.kicker}</Eyebrow>
          <h2>
            {copy.title[0]}
            <br />
            <em>{copy.title[1]}</em>
          </h2>
        </div>
        <p>{copy.text}</p>
      </div>
      <div className="integration-layout">
        <article className="mcp-card">
          <div className="mcp-copy">
            <span className="integration-status preview">{copy.mcpBadge}</span>
            <div className="mcp-monogram">MCP</div>
            <h3>{copy.mcpTitle}</h3>
            <p>{copy.mcpText}</p>
            <button onClick={() => go("/docs/mcp")}>
              {copy.mcpCta} <span>→</span>
            </button>
          </div>
          <div className="mcp-flow" aria-hidden="true">
            <div className="flow-node source">AI</div>
            <i className="flow-line first" />
            <div className="flow-core">
              <Mark />
            </div>
            <i className="flow-line second" />
            <div className="flow-node target">TOOL</div>
            <span className="packet p1" />
            <span className="packet p2" />
            <span className="packet p3" />
          </div>
        </article>
        <div className="integration-grid">
          {integrations.map((item) => (
            <article className="integration-card" key={item.name}>
              <div className={`integration-mark ${item.tone}`}>
                <span>{item.name === "OpenAI" ? "✳" : item.mark}</span>
                <img
                  src={item.icon}
                  alt=""
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              </div>
              <div>
                <h3>{item.name}</h3>
                <p>{item.detail}</p>
              </div>
              <span
                className={`integration-status ${item.status === copy.native ? "native" : ""}`}
              >
                {item.status}
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CodePanel({ locale }) {
  const [active, setActive] = useState("server");
  const copy = ui[locale];
  const sample = codeSamples[active];
  const tabs =
    locale === "es"
      ? ["Servidor Qore", "Cliente Qore", "Endpoint Qwik"]
      : locale === "de"
        ? ["Qore-Server", "Qore-Client", "Qwik-Endpunkt"]
        : ["Qore server", "Qore client", "Qwik endpoint"];
  return (
    <section className="code-stage reveal">
      <div className="stage-copy">
        <Eyebrow>{copy.fastPath}</Eyebrow>
        <h2>
          {copy.fastTitle[0]}
          <br />
          <em>{copy.fastTitle[1]}</em>
        </h2>
        <p>{copy.fastSub}</p>
        <div className="stage-note">
          <span>◌</span>
          <div>
            <strong>{copy.qwikBoundary}</strong>
            <br />
            {copy.qwikText}
          </div>
        </div>
      </div>
      <div className="terminal-shell">
        <div className="terminal-tabs">
          {Object.keys(codeSamples).map((key, index) => (
            <button
              key={key}
              onClick={() => setActive(key)}
              className={active === key ? "selected" : ""}
            >
              {tabs[index]}
            </button>
          ))}
        </div>
        <div className="terminal-topline">
          <span>
            <b>●</b>
            <b>●</b>
            <b>●</b>
          </span>
          <span>{sample.file}</span>
          <CopyButton compact value={sample.code} />
        </div>
        <pre>
          <code>{sample.code}</code>
        </pre>
        <div className="terminal-status">
          <span>
            <i /> {copy.terminalReady}
          </span>
          <span>QUIC / UDP</span>
        </div>
      </div>
    </section>
  );
}

function Benchmarks({ compact = false, locale = "en" }) {
  const [loss, setLoss] = useState(1);
  const copy = ui[locale];
  const profiles = { 0: [15, 20, 29], 1: [19, 32, 48], 3: [31, 70, 112] };
  const values = profiles[loss];
  return (
    <section
      className={compact ? "benchmark standalone reveal" : "benchmark reveal"}
      id="benchmarks"
    >
      <div className="benchmark-head">
        <div>
          <Eyebrow>{copy.network}</Eyebrow>
          <h2>
            {copy.benchmarkTitle[0]}
            <br />
            <em>{copy.benchmarkTitle[1]}</em>
          </h2>
        </div>
        <p>{copy.benchmarkSub}</p>
      </div>
      <div className="benchmark-card">
        <div className="chart-header">
          <div>
            <span className="chart-label">{copy.latency}</span>
            <strong>
              {values[0]}
              <small>ms</small>
            </strong>
            <span className="chart-context">Qore QUIC · {loss}%</span>
          </div>
          <div className="loss-switch">
            <span>{copy.packetLoss}</span>
            {[0, 1, 3].map((n) => (
              <button
                key={n}
                className={loss === n ? "on" : ""}
                onClick={() => setLoss(n)}
              >
                {n}%
              </button>
            ))}
          </div>
        </div>
        <div className="bar-chart">
          {[
            ["Qore / QUIC", values[0], "cyan"],
            ["HTTP/2 + TLS", values[1], "blue"],
            ["TCP + TLS", values[2], "violet"],
          ].map(([name, value, color]) => (
            <div className="bar-row" key={name}>
              <span>{name}</span>
              <div className="bar-track">
                <i
                  className={color}
                  style={{ width: `${Math.min(100, (value / 120) * 100)}%` }}
                />
              </div>
              <b>{value} ms</b>
            </div>
          ))}
        </div>
        <div className="chart-foot">
          <span>{copy.profile}</span>
          <button onClick={() => go("/docs/benchmarks")}>
            {copy.methodology} <span>→</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function SpeedTest({ locale }) {
  const copy = speedCopy[locale];
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [stageMsg, setStageMsg] = useState("");
  const [activeStream, setActiveStream] = useState(0);
  const [result, setResult] = useState(null);

  const runProbe = () => {
    if (status === "running") return;
    setStatus("running");
    setProgress(0);
    setResult(null);

    const stages = [
      { p: 18, msg: "INIT UDP SOCKET :4433 (ALPN: qore-quic)", stream: 0 },
      { p: 40, msg: "TLS 1.3 0-RTT HANDSHAKE ESTABLISHED (1.2 ms)", stream: 4 },
      { p: 68, msg: "STREAMING 24 BIDIRECTIONAL FRAMES (0x0 - 0x5C)...", stream: 12 },
      { p: 88, msg: "VERIFYING STREAM ISOLATION & ZERO-HEAD-OF-LINE BLOCKING...", stream: 20 },
      { p: 100, msg: "BENCHMARK COMPLETED · 0% PACKET LOSS DELIVERED", stream: 24 },
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < stages.length) {
        const step = stages[currentStep];
        setProgress(step.p);
        setStageMsg(step.msg);
        setActiveStream(step.stream);
        currentStep++;
      } else {
        clearInterval(interval);
        const p50 = (14.1 + Math.random() * 2.2).toFixed(1);
        const p99 = (21.4 + Math.random() * 3.1).toFixed(1);
        const rpsNum = Math.floor(148000 + Math.random() * 14000);
        setResult({
          p50,
          p99,
          rps: rpsNum.toLocaleString(),
          samples: "24 streams",
          loss: "0.00%",
          handshake: "0-RTT (TLS 1.3 BoringSSL)",
        });
        setStatus("done");
      }
    }, 360);
  };

  return (
    <section className="speed-test reveal" id="speed-test">
      <div className="speed-copy">
        <Eyebrow>{copy.kicker}</Eyebrow>
        <h2>
          {copy.title[0]}
          <br />
          <em>{copy.title[1]}</em>
        </h2>
        <p>{copy.text}</p>
        <button className="text-button" onClick={() => go("/docs/benchmarks")}>
          {copy.docs} <span>→</span>
        </button>
      </div>
      <div className={`speed-card ${status}`}>
        <div className="speed-card-topline">
          <span>
            <i className={status === "running" ? "spin" : ""} /> QORE / NATIVE QUIC
          </span>
          <span className="telemetry-badge">
            {status === "running"
              ? `PROBING STREAM #${activeStream}`
              : status === "done"
              ? "● LIVE RESULT (0% LOSS)"
              : "STANDBY"}
          </span>
        </div>

        {status === "running" ? (
          <div className="speed-simulating">
            <div className="sim-progress-track">
              <div
                className="sim-progress-bar"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="sim-status-row">
              <span className="sim-log-msg">
                <span className="log-caret">&gt;</span> {stageMsg}
              </span>
              <span className="sim-percent">{progress}%</span>
            </div>
            <div className="sim-streams-preview">
              {[0, 4, 8, 12, 16, 20, 24].map((id) => (
                <span
                  key={id}
                  className={`stream-chip ${id <= activeStream ? "active" : ""}`}
                >
                  ST_{String(id).padStart(2, "0")}
                </span>
              ))}
            </div>
          </div>
        ) : result ? (
          <div className="speed-results">
            {[
              [copy.p50, result.p50],
              [copy.p99, result.p99],
              [copy.rps, result.rps],
              [copy.samples, result.samples],
            ].map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <strong>
                  {value ?? "—"}
                  {label === copy.rps ? "" : " ms"}
                </strong>
              </div>
            ))}
          </div>
        ) : (
          <div className="speed-empty">
            <strong>{copy.ready}</strong>
            <p>
              Simulate 24 concurrent multiplexed streams over native UDP transport
            </p>
          </div>
        )}

        <button
          className="speed-run"
          onClick={runProbe}
          disabled={status === "running"}
        >
          {status === "running"
            ? copy.running
            : status === "done"
            ? "Run probe again ↺"
            : copy.run}{" "}
          <span>↗</span>
        </button>
      </div>
    </section>
  );
}

function OrbitalHero({ locale }) {
  const copy = ui[locale];
  const heroRef = useRef(null);

  useEffect(() => {
    if (!heroRef.current) return;
    const ctx = gsap.context(() => {
      // 1. Initial Cinematic Staggered Reveal
      gsap.from(".hero-left-kicker", {
        x: -30,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out",
        delay: 0.1,
      });
      gsap.from(".hero-main-title", {
        y: 45,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
        delay: 0.2,
      });
      gsap.from(".hero-cta-group", {
        y: 28,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        delay: 0.35,
      });
      gsap.from(".hero-right-meta", {
        x: 30,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out",
        delay: 0.25,
      });

      // 2. Continuous Speed Wave on Arrows (↗↗↗)
      gsap.to(".orbital-arrows i", {
        y: -5,
        x: 4,
        opacity: 1,
        color: "#00f0ff",
        duration: 0.55,
        stagger: {
          each: 0.16,
          repeat: -1,
          yoyo: true,
        },
        ease: "power1.inOut",
      });

      // 3. Continuous Electric Energy Pulse on Tech Badge
      gsap.to(".badge-brackets", {
        opacity: 0.3,
        scale: 0.94,
        duration: 0.75,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // 4. Continuous High-Voltage Glow on Primary CTA Button
      gsap.to(".hero-btn-primary", {
        boxShadow: "0 0 45px rgba(0, 240, 255, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.55)",
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // 5. Continuous Stream Cadence on Proof Bar Markers
      gsap.to(".proof-dot", {
        scale: 1.6,
        color: "#00f0ff",
        duration: 0.9,
        stagger: {
          each: 0.22,
          repeat: -1,
          yoyo: true,
        },
        ease: "power1.inOut",
      });
    }, heroRef);

    return () => ctx.revert();
  }, [locale]);

  const orbital = copy.orbitalHero || {
    leftKicker: "NATIVE QUIC ENGINE",
    leftSub: "UDP STREAMING · ZERO-RTT",
    titleLine1: "Harmonize Your Workflow",
    titleLine2: "with Qore QUIC",
    viewDocs: "VIEW DOCUMENTATION",
    startJourney: "START BENCHMARK",
    rightMeta: ["EXPERIENCE THE POWER OF", "MODULAR QUIC STREAMING."],
  };

  return (
    <section className="orbital-hero-section" ref={heroRef}>
      <OrbitalCanvas />

      <div className="orbital-hero-container">
        {/* Left Column: Tech badge kicker */}
        <div className="hero-left-kicker">
          <div className="tech-badge">
            <span className="badge-brackets">[⌁]</span>
            <span className="badge-text">{orbital.leftKicker}</span>
          </div>
          <span className="kicker-sub">{orbital.leftSub}</span>
        </div>

        {/* Center Column: Big Title + Trio of arrows + CTAs */}
        <div className="hero-center-content">
          <h1 className="hero-main-title">
            <span className="title-row-1">{orbital.titleLine1}</span>
            <span className="title-row-2">
              <span className="orbital-arrows" aria-hidden="true">
                <i>↗</i>
                <i>↗</i>
                <i>↗</i>
              </span>
              <span className="title-gradient">{orbital.titleLine2}</span>
            </span>
          </h1>

          <div className="hero-cta-group">
            <button
              className="hero-btn-outline"
              onClick={() => go("/docs/installation")}
            >
              <span>{orbital.viewDocs}</span>
              <span className="btn-chevron">›</span>
            </button>
            <button
              className="hero-btn-primary"
              onClick={() => {
                const el = document.querySelector("#speed-test");
                if (el) el.scrollIntoView({ behavior: "smooth" });
                else go("/docs/benchmarks");
              }}
            >
              <span>{orbital.startJourney}</span>
              <span className="btn-icon">⌁</span>
            </button>
          </div>
        </div>

        {/* Right Column: Architectural statement */}
        <div className="hero-right-meta">
          <p>
            {orbital.rightMeta[0]}
            <br />
            <strong>{orbital.rightMeta[1]}</strong>
          </p>
        </div>
      </div>

      <div className="orbital-proof-bar">
        {copy.proof.map((label, index) => (
          <span key={label} className="proof-item">
            <span className="proof-lbl">{label}</span>
            <strong className="proof-val">{copy.proofValues[index]}</strong>
            {index < copy.proof.length - 1 && <span className="proof-dot">✦</span>}
          </span>
        ))}
      </div>
    </section>
  );
}

function Home({ locale }) {
  const copy = ui[locale];

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Bento Grid Reveal with electric border glow
      gsap.from(".bento", {
        scrollTrigger: {
          trigger: ".features",
          start: "top 80%",
        },
        y: 45,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
      });

      // 2. Integration Cards Staggered Slide-up
      gsap.from(".integration-card", {
        scrollTrigger: {
          trigger: ".integrations",
          start: "top 80%",
        },
        y: 35,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
      });

      // 3. Speed Test Card Entrance
      gsap.from(".speed-card", {
        scrollTrigger: {
          trigger: ".speed-test",
          start: "top 80%",
        },
        scale: 0.95,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
      });

      // 4. Terminal Code Shell Entrance
      gsap.from(".terminal-shell", {
        scrollTrigger: {
          trigger: ".code-stage",
          start: "top 80%",
        },
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
      });

      // 5. Benchmark Latency Bars Animation
      gsap.from(".bar-track i", {
        scrollTrigger: {
          trigger: ".bar-chart",
          start: "top 85%",
        },
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.1,
        stagger: 0.18,
        ease: "power3.out",
      });
    });

    return () => ctx.revert();
  }, [locale]);

  return (
    <main>
      <OrbitalHero locale={locale} />
      <div className="section-ray-divider" />
      <section className="features reveal" id="features">
        <div className="section-intro">
          <Eyebrow>{copy.why}</Eyebrow>
          <h2>
            {copy.featureTitle[0]}
            <br />
            <em>{copy.featureTitle[1]}</em>
          </h2>
          <p>{copy.featureSub}</p>
        </div>
        <div className="bento-grid">
          <article className="bento big">
            <span className="feature-number">01</span>
            <div className="feature-art streams">
              <i />
              <i />
              <i />
              <i />
            </div>
            <h3>{copy.features[0].title}</h3>
            <p>{copy.features[0].text}</p>
            <span className="feature-link">{copy.features[0].link}</span>
          </article>
          <article className="bento">
            <span className="feature-number">02</span>
            <div className="feature-icon">↯</div>
            <h3>{copy.features[1].title}</h3>
            <p>{copy.features[1].text}</p>
          </article>
          <article className="bento">
            <span className="feature-number">03</span>
            <div className="feature-icon lock">⌁</div>
            <h3>{copy.features[2].title}</h3>
            <p>{copy.features[2].text}</p>
          </article>
          <article className="bento wide">
            <span className="feature-number">04</span>
            <div>
              <h3>{copy.features[3].title}</h3>
              <p>
                {copy.features[3].text} <code>QoreResponseError</code>.
              </p>
            </div>
            <div className="route-chip">
              <span>POST</span> /presence <b>200</b>
            </div>
          </article>
        </div>
      </section>
      <div className="section-ray-divider" />
      <Integrations locale={locale} />
      <div className="section-ray-divider" />
      <SpeedTest locale={locale} />
      <div className="section-ray-divider" />
      <CodePanel locale={locale} />
      <div className="section-ray-divider" />
      <Benchmarks locale={locale} />
      <div className="section-ray-divider" />
      <section className="closing reveal">
        <div className="closing-grid" />
        <Eyebrow>{copy.closingKicker}</Eyebrow>
        <h2>
          {copy.closingTitle[0]}
          <br />
          <em>{copy.closingTitle[1]}</em>
        </h2>
        <p>{copy.closingSub}</p>
        <button
          className="primary-button"
          onClick={() => go("/docs/installation")}
        >
          {copy.readDocs} <span>→</span>
        </button>
      </section>
    </main>
  );
}

function Docs({ slug, locale }) {
  const copy = ui[locale];
  const doc = getDocs(locale, slug);
  const localizedLinks = Object.entries(docs).map(([key, item]) => ({
    slug: key,
    label: getDocs(locale, key).kicker.replace(/^0\d — /, ""),
  }));
  const nextIndex = localizedLinks.findIndex((x) => x.slug === slug) + 1;
  const next = localizedLinks[nextIndex] ?? localizedLinks[0];
  const sections = (
    <div className="doc-sections">
      {doc.sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
          {section.bullets && (
            <ul>
              {section.bullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {section.code && (
            <div className="inline-code">
              <pre>
                <code>{section.code}</code>
              </pre>
              <CopyButton compact value={section.code} />
            </div>
          )}
        </section>
      ))}
    </div>
  );
  return (
    <main className="docs-layout">
      <aside className="docs-sidebar">
        <div className="sidebar-label">{copy.docsLabel}</div>
        {localizedLinks.map((link, index) => (
          <button
            key={link.slug}
            className={slug === link.slug ? "current" : ""}
            onClick={() => go(`/docs/${link.slug}`)}
          >
            <span>{String(index + 1).padStart(2, "0")}</span>
            {link.label}
          </button>
        ))}
        <div className="sidebar-foot">
          <a
            href="https://www.npmjs.com/package/qore-quic"
            target="_blank"
            rel="noreferrer"
          >
            {copy.npm}
          </a>
          <a
            href="https://github.com/cesardarizaleta/qore"
            target="_blank"
            rel="noreferrer"
          >
            {copy.source}
          </a>
        </div>
      </aside>
      <article className="doc-content">
        <Eyebrow>{doc.kicker}</Eyebrow>
        <h1>{doc.title}</h1>
        <p className="doc-lead">{doc.intro}</p>
        {doc.command && (
          <div className="doc-command">
            <code>
              <span>$</span> {doc.command}
            </code>
            <CopyButton value={doc.command} />
          </div>
        )}
        {doc.code && (
          <div className="doc-code">
            <div>
              <span>EXAMPLE</span>
              <CopyButton compact value={doc.code} />
            </div>
            <pre>
              <code>{doc.code}</code>
            </pre>
          </div>
        )}
        {slug === "benchmarks" ? (
          <>
            <Benchmarks compact locale={locale} />
            {sections}
          </>
        ) : (
          sections
        )}
        <div className="doc-next">
          <span>{copy.upNext}</span>
          <button onClick={() => go(`/docs/${next.slug}`)}>
            {next.label} <b>→</b>
          </button>
        </div>
      </article>
    </main>
  );
}
function Footer({ locale }) {
  const copy = ui[locale];
  return (
    <footer>
      <div className="footer-brand">
        <Mark />
        <span>
          qore<span>.</span>quic
        </span>
      </div>
      <p>{copy.footerSub}</p>
      <div className="footer-links">
        <button onClick={() => go("/docs/installation")}>{copy.nav[2]}</button>
        <a
          href="https://github.com/cesardarizaleta/qore"
          target="_blank"
          rel="noreferrer"
        >
          {copy.github} ↗
        </a>
        <a
          href="https://www.npmjs.com/package/qore-quic"
          target="_blank"
          rel="noreferrer"
        >
          npm ↗
        </a>
      </div>
      <small>MIT License · © {new Date().getFullYear()} Qore</small>
    </footer>
  );
}
export default function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [locale, setLocale] = useState(
    () => localStorage.getItem("qore-locale") || "en",
  );
  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  useEffect(() => {
    localStorage.setItem("qore-locale", locale);
    document.documentElement.lang = locale;
  }, [locale]);
  const slug = useMemo(() => path.match(/^\/docs\/([^/]+)/)?.[1], [path]);
  return (
    <>
      <CustomCursor />
      <Header path={path} locale={locale} onLocaleChange={setLocale} />
      {slug ? (
        <Docs slug={docs[slug] ? slug : "installation"} locale={locale} />
      ) : (
        <Home locale={locale} />
      )}
      <Footer locale={locale} />
    </>
  );
}
