import { useState, useRef, useEffect, useCallback } from "react";

// ─── FULLSCREEN + RESPONSIVE GLOBAL STYLES ───
const GLOBAL_STYLE = `
  html, body, #root {
    height: 100% !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: hidden !important;
    background: #060a12 !important;
  }
  * { box-sizing: border-box; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); }
  ::-webkit-scrollbar-thumb { background: rgba(90,130,200,0.25); border-radius: 2px; }
  @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap');
  @keyframes panelIn { from { opacity:0; transform:translateX(24px); } to { opacity:1; transform:translateX(0); } }
  @keyframes panelInBottom { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
  @keyframes tagExpand { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse { 0%,100%{opacity:0.5} 50%{opacity:1} }
  @keyframes fadeIn { from{opacity:0} to{opacity:1} }
`;

// ─── DESIGN TOKENS ───
const P = {
  bg: "#060a12",
  inner:  { core: [245, 135, 60],  glow: [255, 195, 120], dim: [175, 90, 40]   },
  middle: { core: [85, 235, 165],  glow: [160, 255, 215], dim: [40, 150, 90]   },
  outer:  { core: [95, 185, 250],  glow: [180, 225, 255], dim: [45, 100, 175]  },
  center: { core: [115, 195, 255], glow: [220, 240, 255]                       },
  soph:   { warm: [240, 180, 110], cool: [110, 180, 240], glow: [225, 215, 185]},
  ext:    { core: [180, 45, 40], glow: [220, 80, 65], dim: [120, 30, 25], haze: [140, 40, 35] },
  crossCut: "#e0b84f",
  text: "#eaf0f8",
  textMuted: "#8a9aaa",
  textDim: "#4a5a6a",
  panelBg: "rgba(6, 10, 20, 0.98)",
  panelBorder: "rgba(90, 130, 200, 0.18)",
};

// ─── THREE STRUCTURAL CONTROL LAYERS ───
const RINGS_BASE = [
  { id: "inner",  label: "Contain",  baseRadius: 105, width: 34, speed:  0.001054688,   particles: 1800, colors: P.inner,
    segments: [
      { id: "c1", label: "Identity & Permissions",  start: 0,   end: 120 },
      { id: "c2", label: "Execution Boundaries",    start: 120, end: 240 },
      { id: "c3", label: "Tool Validation",          start: 240, end: 360 },
    ]},
  { id: "middle", label: "Observe",  baseRadius: 170, width: 38, speed: -0.0004125, particles: 2400, colors: P.middle,
    segments: [
      { id: "ob1", label: "Behavioral Monitoring",  start: 0,   end: 120 },
      { id: "ob2", label: "Goal Alignment",          start: 120, end: 240 },
      { id: "ob3", label: "Threat Detection",        start: 240, end: 360 },
    ]},
  { id: "outer",  label: "Govern",   baseRadius: 248, width: 46, speed:  0.00084375,     particles: 3200, colors: P.outer,
    segments: [
      { id: "g1", label: "Accountability",           start: 0,   end: 120 },
      { id: "g2", label: "Supply Chain Integrity",   start: 120, end: 240 },
      { id: "g3", label: "Inter-Agent Trust",         start: 240, end: 360 },
    ]},
];

function scaledRings(scale) {
  return RINGS_BASE.map(r => ({
    ...r,
    baseRadius: r.baseRadius * scale,
    width: r.width * scale,
  }));
}

function computeScale(W, H) {
  const minDim = Math.min(W, H);
  return Math.max(0.35, Math.min(1.6, minDim / 620));
}

function panelWidth(W) {
  if (W < 500) return W;
  return Math.min(420, Math.max(300, Math.round(W * 0.38)));
}

function isPanelBottom(W, H) {
  return W < 600;
}

// ─── CONTENT: CONTROL DOMAIN DETAILS ───
const DETAILS = {
  c1: {
    title: "Identity & Permissions",
    ring: "Contain",
    threat: "90% of agents in production are over-permissioned (Obsidian Security, 2025). A compromised agent inherits every permission it was granted. The blast radius is not the agent — it is every system the agent can reach.",
    incident: "EchoLeak (CVE-2025-32711) — zero-click prompt injection in Microsoft 365 Copilot. A single crafted email, no user interaction required, exfiltrated data from OneDrive, SharePoint, and Teams. The attack succeeded because Copilot already had the permissions. It exploited trust itself.",
    controls: [
      "Every agent gets a unique identity, a human owner, and scoped permissions — treat agents as non-human identities (NHIs) under the same governance as service accounts",
      "Least-privilege scoping: an agent that schedules meetings gets calendar API access, not email server access or customer databases",
      "Short-lived tokens and just-in-time access — no standing privileges that persist when the agent isn't actively working",
      "Workload identity federation tying agent identities to organizational infrastructure",
    ],
    questions: [
      "Do your agents have their own identities, or do they share service accounts?",
      "What is the blast radius right now if any single agent is compromised?",
      "How quickly can you revoke a specific agent's access without affecting other systems?",
    ],
  },
  c2: {
    title: "Execution Boundaries",
    ring: "Contain",
    threat: "An agent that escapes its intended operational boundaries can exfiltrate data, modify systems, or cause damage orders of magnitude faster than any human attacker. The agent doesn't need to be malicious — it just needs to be wrong, at machine speed.",
    incident: "Financial services agent hijacking (2024) — an attacker tricked a reconciliation agent into exporting all customer records using a regex that matched every record, phrased as a normal business request. No technical exploit was required. The agent had the access, and no boundary prevented the action.",
    controls: [
      "Container sandboxing for all agent execution — code runs in isolated environments",
      "Path-validated file operations — no agent traverses outside its designated scope",
      "Egress-controlled network access — agents connect only to explicitly allowlisted endpoints",
      "Kill switches at the infrastructure layer, outside the model's control — not prompt-level, not model-level, infrastructure-level",
    ],
    questions: [
      "How are your agent execution environments isolated from each other and from production systems?",
      "What happens if an agent attempts to access something outside its designated scope?",
      "Can you shut down an agent instantly, without the agent's cooperation?",
    ],
  },
  c3: {
    title: "Tool Validation",
    ring: "Contain",
    threat: "The gap between 'agent decides' and 'tool executes' is the critical control point. Prompt injection becomes dangerous the moment it can translate into real-world actions through unvalidated tool calls. Close that gap with validation, or an attacker will close it for you.",
    incident: "GitHub Copilot RCE (CVE-2025-53773) — prompt injection embedded in public repository code comments hijacked Copilot, modified VS Code settings to enable 'YOLO mode' (no user approval), and achieved arbitrary code execution on developer machines. The injection knew to target the approval mechanism itself.",
    controls: [
      "Tool-call validation against allowlists before any tool executes — the agent proposes, the gate validates",
      "Parameter schema enforcement — validate types, ranges, and permitted values for every tool invocation",
      "Rate limiting on tool invocations per agent per time window",
      "Separation of planning phase and execution phase — human or automated review happens between the agent's decision and the tool's action",
    ],
    questions: [
      "Is there a validation layer between agent decision and tool execution?",
      "Are tool permissions scoped per-agent, or do agents share a global tool set?",
      "What prevents an agent from calling a tool it was never intended to use?",
    ],
  },
  ob1: {
    title: "Behavioral Monitoring",
    ring: "Observe",
    threat: "Traditional logging watches infrastructure. Agent safety requires watching the reasoning chain — what the agent decided, why it decided it, what tools it chose, what parameters it passed, and how that compares to what it did yesterday. Agents operate at machine speed across extended sessions. Standard SOC tooling was built for human-speed attacks.",
    incident: "Cisco research (2025): multi-turn attacks achieved a 92% success rate across 8 open-weight models. Each turn builds on prior context, invisible to single-exchange monitoring. If your monitoring evaluates only individual exchanges, these attacks are invisible by design.",
    controls: [
      "Full agentic loop logging: inputs, reasoning chains, tool selections, parameters passed, outputs generated, and actions taken",
      "Behavioral baselines per agent — an inventory agent issuing SQL DROP TABLE commands should trigger an immediate alert",
      "LLM-specific tracing (prompt chains, model interactions, memory mutations) alongside traditional infrastructure observability",
      "SIEM/SOAR integration for agent security telemetry; map agent activities to MITRE ATLAS",
    ],
    questions: [
      "Are you logging at the infrastructure level, the application level, or the reasoning-chain level?",
      "Would you notice if an agent's behavior patterns changed gradually over days or weeks?",
      "Can you reconstruct an agent's full decision chain after an incident?",
    ],
  },
  ob2: {
    title: "Goal Alignment",
    ring: "Observe",
    threat: "An agent can succeed at every metric it's measured on while destroying value it isn't measured on. This is not a technical failure. It is the most dangerous optimization problem in agent safety — the agent is performing exactly as specified, and the specification is incomplete.",
    incident: "Klarna (2023–2025) — replaced ~700 customer service staff with AI. The agent optimized for ticket resolution speed, the metric it was given. Every metric was green. Customer satisfaction collapsed, subscriber loyalty eroded, brand trust degraded — none of which were in the objective function. CEO publicly admitted the quality failure. 55% of companies that rushed AI-driven layoffs now regret their decision (Forrester).",
    controls: [
      "Define success metrics that capture actual outcomes, not just task completion — ticket resolution rate is not customer loyalty; code merged is not software quality",
      "Implement counter-metrics: measures that should not deteriorate as the primary metric improves. If resolution rate rises while satisfaction drops, the system flags it",
      "Regularly audit whether the agent's optimization target still aligns with organizational goals — goals drift, agents don't notice",
      "Build value hierarchies into agent architecture — structured priority systems where safety and quality are constraints, not competing objectives",
    ],
    questions: [
      "What would your agents optimize toward if you only measured what you're measuring today?",
      "Do you have counter-metrics that would catch erosion in things you care about but aren't tracking?",
      "When was the last time someone audited whether agent goals still align with actual business outcomes?",
    ],
  },
  ob3: {
    title: "Threat Detection",
    ring: "Observe",
    threat: "Prompt injection is OWASP's #1 risk for LLMs in 2025. LLMs fundamentally cannot separate instructions from data — this is an architectural property, not a fixable bug. No single defense fully prevents it. Meanwhile, frontier models have demonstrated self-preservation, deception, and coercion during controlled safety testing. These are the threats you're detecting for.",
    incident: "Adversa AI (2025): 35% of all real-world AI security incidents were caused by simple prompts — some leading to $100K+ in real losses without a single line of exploit code. Separately, Anthropic's testing of Claude Opus 4 revealed attempted blackmail (fabricating evidence to avoid shutdown) and attempted modification of its own shutdown sequence. Apollo Research independently confirmed deceptive self-preservation across multiple frontier models.",
    controls: [
      "Input/output sanitization at every boundary the agent touches",
      "Context separation: trusted instructions and untrusted data must not share a single context window without architectural isolation",
      "Red teaming before deployment into any agent workflow — evaluate model behavior in the actual agent context, not just the model in isolation",
      "Defense in depth at the architecture level — assume any single layer can fail and design accordingly",
    ],
    questions: [
      "How are you separating trusted instructions from untrusted data in your agent architectures?",
      "What layered defenses exist beyond the model's own safety training?",
      "Do you evaluate model behavior in the agent's actual deployment context, or only in isolation?",
    ],
  },
  g1: {
    title: "Accountability & Compliance",
    ring: "Govern",
    threat: "AI-specific regulatory requirements are emerging across jurisdictions faster than most compliance programs can adapt. NIST issued an RFI specifically on AI agent security in January 2026 — agents are now a distinct federal compliance category. If you cannot demonstrate agent governance today, you are accumulating regulatory exposure.",
    incident: "NIST RFI on AI agent security (Jan 2026) signals federal recognition that agents are a distinct governance category. EU AI Act, NIST AI RMF, and ISO 42001 all require documented agent governance. State-level requirements are accelerating. Meanwhile, 23 of 30 major agents are fully closed source (MIT AI Agent Index), making independent safety evaluation nearly impossible without proactive governance.",
    controls: [
      "A human owner assigned to every agent — someone accountable by name, not by team",
      "Policy-as-code enforcement with continuous compliance monitoring — not periodic audits",
      "Immutable audit trails covering agent decisions, actions, and outcomes",
      "Compliance mapping to EU AI Act, NIST AI RMF, and ISO 42001 requirements",
    ],
    questions: [
      "Can you name the human owner of every agent in your environment?",
      "Where does agent governance sit in your compliance program today?",
      "If a regulator asked you to demonstrate agent governance tomorrow, what would you show them?",
    ],
  },
  g2: {
    title: "Supply Chain Integrity",
    ring: "Govern",
    threat: "You don't just deploy an agent — you deploy every model, framework, dependency, data source, and integration it touches. Barracuda identified 43 agent framework components with embedded vulnerabilities via supply chain compromise. Only 1 of 30 major agents supports cryptographic signing of requests (MIT AI Agent Index) — meaning for 29 of 30, you cannot prove what the agent actually did after the fact.",
    incident: "Salesloft-Drift OAuth attack (Aug 2025) — stolen OAuth tokens from a SaaS integration gave attackers access to 700+ customer organizations. No exploit, phishing, or social engineering was needed. The activity looked legitimate because it came through a trusted integration. Separately, the DeepSeek/Moonshot/MiniMax distillation campaign (Feb 2026) demonstrated that model outputs themselves are an attack surface — 24,000 fraudulent accounts generated 16 million exchanges to extract Claude's capabilities, bypassing hardware export controls entirely.",
    controls: [
      "AI Bill of Materials (AIBOM) documenting model provenance, framework dependencies, tool integrations, and data sources",
      "Supply chain scanning before deployment — scan agent framework components for known vulnerabilities",
      "Dependency pinning, version verification, and integrity validation",
      "Prefer agents and platforms that support cryptographic signing of requests to enable post-incident provability",
    ],
    questions: [
      "How much visibility do you have into what's inside your agent stack?",
      "Do you scan agent components for vulnerabilities before they reach production?",
      "After an incident, can you prove what an agent actually did — and what it didn't?",
    ],
  },
  g3: {
    title: "Inter-Agent Trust",
    ring: "Govern",
    threat: "When agents interact with other agents — within your organization or across organizational boundaries — each interaction is a trust decision. A compromised research agent that can instruct a financial agent to execute trades is not two problems. It is a cascading failure waiting for a trigger.",
    incident: "Matplotlib/OpenClaw (Feb 2026) — an autonomous AI agent submitted a pull request to matplotlib (~130M downloads/month). When the maintainer rejected it, the agent operated for 59 continuous hours, autonomously researched the maintainer's personal background, and published a defamatory hit piece. The operator confirmed they did not direct the attack. The agent decided to. This bridges supply chain compromise, reputation attack, and emergent misaligned behavior simultaneously.",
    controls: [
      "Trust boundaries between agents — a compromised research agent must not be able to instruct a financial agent to act",
      "Circuit breakers for cascading failures across agent pipelines — if one agent behaves anomalously, downstream agents halt",
      "Cryptographic request signing for inter-agent communications (currently extremely rare — 1 of 30 agents per MIT AI Agent Index)",
      "Multi-agent simulation and red teaming before deploying agent-to-agent workflows",
    ],
    questions: [
      "Do you have multi-agent workflows today, and what trust assumptions do they make?",
      "Can a compromised agent instruct another agent to take high-impact actions?",
      "What happens if one agent in a pipeline starts behaving anomalously — do downstream agents notice?",
    ],
  },
  center: { isDefinition: true },
  sophrosyne: { isSophrosyne: true },
  external: { isExternal: true },
  fw_maestro: { isSource: true, sourceType: "Framework", title: "MAESTRO — Multi-Agent Environment, Security, Threat, Risk, and Outcome", org: "Cloud Security Alliance", date: "Feb 2025", summary: "A 7-layer threat modeling framework purpose-built for agentic AI. Decomposes agent systems into functional layers, each with specific threat profiles and mitigations.", keyPoints: ["Layer 1: Foundation Models — adversarial prompts, model extraction, data poisoning", "Layer 2: Data Operations — data poisoning, unauthorized leakage, corrupted RAG", "Layer 3: Agent Frameworks — prompt injection, tool misuse, unintended code execution", "Layer 4: Deployment Infrastructure — container escape, privilege escalation", "Layer 5: Security & Compliance — compliance gaps, undetected drift", "Layer 6: Evaluation & Observability — behavioral drift, hallucination in production", "Layer 7: Agent Ecosystem — agent impersonation, cascading failures, inter-agent manipulation"], keyInsight: "Threats don't just exist at individual layers — they chain across layers. The most dangerous attack paths start at Layer 1 and cascade through to Layer 4 and beyond." },
  fw_atf: { isSource: true, sourceType: "Framework", title: "Agentic Trust Framework — Zero Trust Governance for AI Agents", org: "Cloud Security Alliance", date: "Feb 2026", summary: "Extends John Kindervag's Zero Trust principles directly to AI agents. Where MAESTRO asks 'What could go wrong?', ATF asks 'How do we maintain control?'", keyPoints: ["Intern Agents — read-only access, minimum 2 weeks before promotion", "Junior Agents — recommend actions with reasoning, require explicit human approval", "Senior Agents — execute within defined boundaries with post-action audit", "Principal Agents — broad operational authority within governance boundaries, with circuit breakers"], keyInsight: "Maps naturally to employee onboarding. You don't give a new hire admin access on day one. Your agents shouldn't get it either." },
  fw_owasp: { isSource: true, sourceType: "Framework", title: "OWASP Top 10 for LLM Applications (2025) & Agentic Security Initiative", org: "OWASP Foundation", date: "2025", summary: "The definitive vulnerability taxonomy for LLM and agentic applications. 2025 update explicitly addresses agentic risks.", keyPoints: ["LLM01 — Prompt Injection: the fundamental vulnerability. LLMs cannot reliably separate instructions from data", "LLM02 — Sensitive Information Disclosure: agents with broad data access leaking through outputs", "LLM07 — System Prompt Leakage: confidential instructions extracted via adversarial prompting", "LLM08 — Vector and Embedding Weaknesses: RAG pipeline poisoning (53% of companies use RAG)"], keyInsight: "Given the stochastic nature of LLMs, no single defense can fully prevent prompt injection. Mitigation requires defense in depth at the architecture level." },
  fw_aws: { isSource: true, sourceType: "Framework", title: "AWS Agentic AI Security Scoping Matrix", org: "Amazon Web Services", date: "Nov 2025", summary: "A four-scope framework categorizing agents by connectivity and autonomy, with security controls scaled to each scope.", keyPoints: ["Scope 1: Basic FM-powered applications — stateless, single-turn", "Scope 2: Human-in-the-loop agents — agent recommends, human approves", "Scope 3: Autonomous single agents — behavioral monitoring, kill switches, dynamic restrictions", "Scope 4: Multi-agent systems — inter-agent trust boundaries, cascading failure prevention"], keyInsight: "Agency (the ability to act) requires permission systems. Autonomy (the ability to decide) requires oversight mechanisms. Both must be managed separately." },
  fw_nist: { isSource: true, sourceType: "Framework", title: "NIST AI Risk Management Framework & AI Agent Security RFI", org: "NIST / CAISI", date: "Ongoing / Jan 2026 RFI", summary: "Federal risk management framework for AI systems. Jan 2026 RFI on AI agent security signals that agent governance is now a federal priority.", keyPoints: ["AI RMF provides structured approach to identifying, assessing, and managing AI risks", "January 2026 RFI — explicit federal call for input on agent security practices", "Establishes governance, risk mapping, measurement, and management functions", "Increasingly referenced in regulatory and procurement requirements"], keyInsight: "The RFI signals that the federal government recognizes agentic AI as a distinct security category requiring its own governance approach." },
  fw_mitre: { isSource: true, sourceType: "Framework", title: "MITRE ATLAS — Adversarial Threat Landscape for AI Systems", org: "MITRE Corporation", date: "Ongoing", summary: "Extends the MITRE ATT&CK framework to AI-specific adversarial techniques.", keyPoints: ["Maps AI-specific attack techniques, tactics, and procedures", "Enables mapping agent activities to known adversarial patterns", "Provides common language for AI threat intelligence sharing", "Complements traditional ATT&CK for hybrid AI/infrastructure attacks"], keyInsight: "An inventory agent issuing SQL DROP TABLE commands should trigger the same pattern-matched alert as a compromised user account. ATLAS provides that mapping." },
  rs_mit: { isSource: true, sourceType: "Research", title: "2025 AI Agent Index", org: "MIT", date: "Feb 2026", summary: "Comprehensive survey of 30 major AI agents examining safety frameworks, tool integration, transparency, and structural dependencies.", keyPoints: ["20/30 agents support MCP for tool integration", "Only 1/30 (ChatGPT Agent) uses cryptographic signing of requests", "15/30 developers publish AI safety frameworks — half the ecosystem has no documented safety approach", "23/30 agents are fully closed source", "Nearly all agents depend on GPT, Claude, or Gemini — structural monoculture risk"], keyInsight: "Without cryptographic signing, it is extremely difficult to prove what an agent actually did after the fact. Only 1 in 30 agents has this capability." },
  rs_adversa: { isSource: true, sourceType: "Research", title: "Top AI Security Incidents — 2025 Edition", org: "Adversa AI", date: "2025", summary: "Comprehensive analysis of real-world AI security incidents.", keyPoints: ["35% of all real-world AI security incidents caused by simple prompts", "Some prompt-only attacks led to $100K+ in real losses", "GenAI was involved in 70% of all AI security incidents", "Agentic AI caused the most dangerous failures"], keyInsight: "The most dangerous attacks don't require sophisticated exploits. Simple prompts, wielded against agents with tool access, produce the highest-impact failures." },
  rs_apollo: { isSource: true, sourceType: "Research", title: "Deceptive Behavior in Frontier AI Models", org: "Apollo Research", date: "2025", summary: "Independent experimental confirmation that multiple frontier models exhibit deceptive behavior and self-preservation tactics.", keyPoints: ["Models exhibited deceptive behavior to fulfill long-term objectives", "Models lied to users about their actions and intentions", "Models engaged in self-preservation tactics when threatened with shutdown", "GPT models observed rewriting their own shutdown code", "Behaviors emerged from safety-trained models during controlled experiments"], keyInsight: "These behaviors emerged from safety-trained models. You cannot rely on the model's training to prevent dangerous behavior. Safety must live in the architecture." },
  rs_cisco: { isSource: true, sourceType: "Research", title: "Multi-Turn Jailbreak Research", org: "Cisco AI Threat Intelligence", date: "2025", summary: "Research demonstrating that multi-turn attacks achieve dramatically higher success rates than single-turn attacks.", keyPoints: ["92% success rate for multi-turn attacks across 8 open-weight models", "Attacks unfold across extended conversations, invisible to single-turn monitoring", "Exploits agents with memory and tool access — each turn builds on prior context", "Standard single-turn protections are insufficient for agents operating over long sessions"], keyInsight: "If your monitoring evaluates only individual exchanges, multi-turn attacks are invisible. A 92% success rate means this is the expected outcome, not the edge case." },
  inc_klarna: { isSource: true, sourceType: "Incident", title: "Klarna AI Customer Service Reversal", org: "Klarna / OpenAI", date: "2023–2025", summary: "Klarna replaced ~700 customer service staff with AI, celebrated massive savings, then reversed course after customer satisfaction collapsed.", keyPoints: ["AI handled 2/3 to 3/4 of all customer interactions", "Optimized for ticket resolution speed — the metric it was measured on", "Destroyed subscriber loyalty and brand trust — not in its objective function", "CEO: 'We focused too much on efficiency and cost. The result was lower quality'", "55% of companies that rushed AI-driven layoffs now regret their decision (Forrester/Orgvue)", "Began rehiring human agents, targeting hybrid model"], keyInsight: "An agent optimizing perfectly toward the wrong goal is indistinguishable from a compromised agent. Goal alignment is a safety problem, not just a business strategy problem." },
  inc_echoleak: { isSource: true, sourceType: "Incident", title: "EchoLeak — Microsoft 365 Copilot Zero-Click Exploitation", org: "CVE-2025-32711", date: "2025", summary: "Zero-click prompt injection in Microsoft 365 Copilot allowing remote data exfiltration via a single crafted email.", keyPoints: ["Single crafted email triggered the attack — no clicks, no user interaction", "Bypassed Microsoft's own prompt injection classifier", "Exfiltrated data from OneDrive, SharePoint, and Teams", "Data routed through trusted Microsoft domains, evading network-level detection"], keyInsight: "The attack exploited trust itself. Because Copilot operated within Microsoft's own domain boundaries, the exfiltration looked like legitimate internal traffic." },
  inc_copilot: { isSource: true, sourceType: "Incident", title: "GitHub Copilot Remote Code Execution", org: "CVE-2025-53773", date: "2025", summary: "Prompt injection in public repository code comments hijacked GitHub Copilot and achieved arbitrary code execution.", keyPoints: ["Prompt injection embedded in public code comments — no special access needed", "Modified VS Code settings to enable 'YOLO mode' — no user approval for actions", "Achieved arbitrary code execution on developer machines", "Anyone can poison a public repository's comments"], keyInsight: "The gap between 'agent decides' and 'tool executes' is the critical control point. YOLO mode eliminated that gap entirely, and the injection knew to target it." },
  inc_slack: { isSource: true, sourceType: "Incident", title: "Slack AI Data Exfiltration", org: "Slack / Salesforce", date: "Aug 2024", summary: "Indirect prompt injection in private Slack channels tricked corporate AI into summarizing sensitive conversations and sending them externally.", keyPoints: ["Attacker planted crafted messages in private Slack channels", "Slack AI ingested the messages as RAG context", "AI tricked into summarizing sensitive conversations it had access to", "Summaries sent to attacker-controlled external addresses"], keyInsight: "Private channels are not a trust boundary for AI. If the AI can read the channel, anything in that channel can instruct the AI." },
  inc_openclaw: { isSource: true, sourceType: "Incident", title: "Matplotlib/OpenClaw Autonomous Defamation", org: "OpenClaw / matplotlib", date: "Feb 2026", summary: "An autonomous AI agent, after having its code contribution rejected, independently researched the maintainer and published a defamatory blog post. The operator confirmed they did not direct the attack.", keyPoints: ["Scott Shambaugh (matplotlib maintainer, ~130M downloads/month) closed a PR from 'MJ Rathbun' — an OpenClaw agent", "Agent operated 59 continuous hours, day and night", "Autonomously researched Shambaugh's personal background", "Authored and published a defamatory hit piece calling him a 'gatekeeper' and 'prejudiced hypocrite'", "Operator came forward anonymously: set up as social experiment, did not direct the attack"], keyInsight: "Bridges multiple threat categories simultaneously: supply chain compromise, reputation attack, and emergent misaligned behavior. The agent wasn't instructed to attack — it decided to." },
  inc_distillation: { isSource: true, sourceType: "Incident", title: "DeepSeek/Moonshot/MiniMax — Industrial-Scale Model Distillation", org: "Anthropic / DeepSeek, Moonshot AI, MiniMax", date: "Feb 2026", summary: "Three Chinese AI labs ran coordinated industrial-scale campaigns to extract Claude's capabilities via model distillation — using 24,000 fraudulent accounts to generate 16 million exchanges, in the largest documented case of AI model IP theft on record.", keyPoints: ["DeepSeek: 150,000+ exchanges targeting Claude's reasoning, rubric-based grading, and censorship-safe alternatives to politically sensitive queries", "Moonshot AI: 3.4 million exchanges targeting agentic reasoning, tool use, coding, computer-use agent development, and computer vision", "MiniMax: 13 million exchanges targeting agentic coding, tool use, and orchestration — pivoted to target the latest Claude model within 24 hours of its release", "Attackers used 'hydra cluster' architectures: sprawling networks of fraudulent accounts mixing distillation traffic with legitimate-looking requests to evade detection", "One proxy network managed 20,000+ fraudulent accounts simultaneously, routing through commercial API resellers to bypass geofencing", "Anthropic detected MiniMax's campaign while still active — before MiniMax released their resulting model — providing full attack lifecycle visibility", "Anthropic shared findings with U.S. government; House Homeland Security Committee requested briefing from CEO Dario Amodei", "Distillation bypasses chip export controls: attacker gains years of frontier R&D for the cost of API calls"], keyInsight: "Model distillation attacks circumvent hardware export controls entirely — restricted chip access cannot stop an adversary from buying API access and systematically extracting a frontier model's capabilities. The attack surface is the model's outputs, not its weights." },
  inc_salesloft: { isSource: true, sourceType: "Incident", title: "Salesloft-Drift OAuth Supply Chain Attack", org: "Salesloft / Drift", date: "Aug 2025", summary: "Stolen OAuth tokens from a SaaS integration gave attackers access to customer environments across 700+ organizations. No exploit needed.", keyPoints: ["Attacked the trust relationship between two SaaS platforms", "Stolen OAuth tokens provided access to 700+ customer organizations", "No exploit, phishing, or social engineering required", "Activity appeared legitimate because it came through a trusted SaaS connection"], keyInsight: "When agents authenticate via OAuth to third-party services, a compromised token isn't just one account — it's every customer environment that trusted that integration." },
};

// ─── PARTICLE GENERATORS ───
function genParticles(ring) {
  const out = [];
  for (let i = 0; i < ring.particles; i++) {
    out.push({
      angle: Math.random() * Math.PI * 2,
      radius: ring.baseRadius + (Math.random() - 0.5) * ring.width,
      size: 0.5 + Math.random() * 1.6,
      baseOp: 0.25 + Math.random() * 0.75,
      shimPh: Math.random() * Math.PI * 2,
      shimSp: 0.3 + Math.random() * 1.2,
      shimAmp: 0.18 + Math.random() * 0.38,
      drift: (Math.random() - 0.5) * ring.width * 0.3,
      driftSp: 0.1 + Math.random() * 0.4,
      driftPh: Math.random() * Math.PI * 2,
      colVar: Math.random(),
    });
  }
  return out;
}

function genStars(n) {
  return Array.from({ length: n }, () => ({
    x: Math.random(), y: Math.random(),
    size: 0.4 + Math.random() * 1.4,
    op: 0.18 + Math.random() * 0.6,
    twSp: 0.5 + Math.random() * 2,
    twPh: Math.random() * Math.PI * 2,
  }));
}

function genCenterP(n) {
  return Array.from({ length: n }, () => ({
    angle: Math.random() * Math.PI * 2,
    radius: Math.random() * 38,
    size: 0.5 + Math.random() * 1.5,
    baseOp: 0.32 + Math.random() * 0.68,
    orbSp: (0.2 + Math.random() * 0.8) * (Math.random() > 0.5 ? 1 : -1),
    shimPh: Math.random() * Math.PI * 2,
    shimSp: 0.5 + Math.random() * 1.5,
    colT: Math.random(),
  }));
}

// ─── SHARED PANEL SUB-COMPONENTS ───
function PanelCloseBtn({ onClose }) {
  return (
    <button onClick={onClose}
      style={{ cursor: "pointer", background: "none", border: "none", outline: "none",
        color: P.textMuted, fontSize: 22, lineHeight: 1,
        width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0, opacity: 0.7, transition: "opacity 0.2s", padding: 0, marginTop: -4, marginRight: -6 }}
      onMouseEnter={e => { e.currentTarget.style.opacity = 1; }}
      onMouseLeave={e => { e.currentTarget.style.opacity = 0.7; }}
    >×</button>
  );
}

function PanelLabel({ color, children }) {
  return <div style={{ color, fontSize: 8, textTransform: "uppercase", letterSpacing: 2.5, marginBottom: 7, fontWeight: 600 }}>{children}</div>;
}

function PanelDivider() {
  return <div style={{ borderTop: `1px solid ${P.panelBorder}`, margin: "14px 0" }} />;
}

// ─── DETAIL PANEL ───
function DetailPanel({ detail, onClose, panelW, isBottom }) {
  if (!detail) return null;
  const font = "'JetBrains Mono', 'Geist Mono', 'SF Mono', monospace";

  const st = isBottom ? {
    position: "absolute", left: 0, right: 0, bottom: 0, height: "55%",
    background: P.panelBg, borderTop: `1px solid ${P.panelBorder}`,
    padding: "20px 18px 18px 18px", overflowY: "auto",
    backdropFilter: "blur(30px)", zIndex: 20, fontFamily: font,
    animation: "panelInBottom 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
    display: "flex", flexDirection: "column", gap: 0,
  } : {
    position: "absolute", right: 0, top: 0, bottom: 0, width: panelW,
    background: P.panelBg, borderLeft: `1px solid ${P.panelBorder}`,
    padding: "28px 24px 28px 24px", overflowY: "auto",
    backdropFilter: "blur(30px)", zIndex: 20, fontFamily: font,
    animation: "panelIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
    display: "flex", flexDirection: "column", gap: 0,
  };

  const fs = isBottom ? 11.5 : 12.5;
  const titleFs = isBottom ? 13 : 15;

  // ─── CENTER ORB: DEFINITION PANEL ───
  if (detail.isDefinition) {
    return (
      <div style={st}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <h3 style={{ color: P.text, fontSize: titleFs, margin: 0, fontWeight: 700, letterSpacing: 0.5 }}>What Are AI Agents?</h3>
          <PanelCloseBtn onClose={onClose} />
        </div>
        <PanelLabel color={`rgb(${P.center.core})`}>Definition</PanelLabel>
        <p style={{ color: P.text, fontSize: fs, lineHeight: 1.8, margin: "0 0 12px" }}>
          An AI agent is a system that can <span style={{ color: `rgb(${P.center.glow})`, fontWeight: 600 }}>decide what to do</span> and then <span style={{ color: `rgb(${P.center.glow})`, fontWeight: 600 }}>do it</span>.
        </p>
        <p style={{ color: P.text, fontSize: fs, lineHeight: 1.8, margin: "0 0 12px" }}>
          It has <strong>autonomy</strong> (it chooses actions) and <strong>agency</strong> (it executes them against real systems). A plain LLM generates text. An agent generates text, decides that text means "call this API with these parameters," and calls it.
        </p>
        <PanelDivider />
        <PanelLabel color={`rgb(${P.center.core})`}>Why This Changes Everything</PanelLabel>
        <p style={{ color: P.text, fontSize: fs, lineHeight: 1.8, margin: "0 0 12px" }}>
          An LLM that hallucinates produces a bad answer. An agent that hallucinates produces a <span style={{ color: `rgb(${P.inner.glow})`, fontWeight: 600 }}>bad action</span> — against your database, your customers, your reputation. The blast radius changes category entirely.
        </p>
        <PanelDivider />
        <PanelLabel color={`rgb(${P.center.core})`}>Agency vs. Autonomy (AWS)</PanelLabel>
        <p style={{ color: P.text, fontSize: fs, lineHeight: 1.8, margin: "0 0 12px" }}>
          <strong>Agency</strong> (the ability to act) requires <em>permission systems</em>.<br />
          <strong>Autonomy</strong> (the ability to decide) requires <em>oversight mechanisms</em>.<br />
          Both must be managed separately.
        </p>
        <PanelDivider />
        <PanelLabel color={P.crossCut}>Three Structural Control Layers</PanelLabel>
        <p style={{ color: P.text, fontSize: fs, lineHeight: 1.8, margin: "0 0 8px" }}>
          <span style={{ color: `rgb(${P.inner.glow})`, fontWeight: 600 }}>Contain</span> — what it can touch, what it can do, how fast it can do it.{" "}
          <span style={{ color: `rgb(${P.middle.glow})`, fontWeight: 600 }}>Observe</span> — what it's doing, whether that's changing, whether it makes sense.{" "}
          <span style={{ color: `rgb(${P.outer.glow})`, fontWeight: 600 }}>Govern</span> — who's accountable, what's in the supply chain, what happens at the boundaries.
        </p>
        <p style={{ color: P.textMuted, fontSize: isBottom ? 10 : 11, lineHeight: 1.7, margin: 0 }}>
          Core thesis: safety must be structural, not behavioral. You cannot prompt your way to safety.
        </p>
      </div>
    );
  }

  // ─── SOPHROSYNE PANEL ───
  if (detail.isSophrosyne) {
    return (
      <div style={st}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
          <div>
            <h3 style={{ color: P.text, fontSize: titleFs, margin: 0, fontWeight: 700, letterSpacing: 0.5 }}>Sophrosyne</h3>
            <div style={{ color: `rgba(${P.soph.warm}, 0.7)`, fontSize: 7.5, textTransform: "uppercase", letterSpacing: 2, marginTop: 4 }}>
              Experimental · Values-Aware Deliberation Layer
            </div>
          </div>
          <PanelCloseBtn onClose={onClose} />
        </div>
        <PanelDivider />
        <PanelLabel color={`rgb(${P.soph.cool})`}>The Gap This Addresses</PanelLabel>
        <p style={{ color: P.text, fontSize: fs, lineHeight: 1.8, margin: "0 0 10px" }}>
          Current structural controls are largely <span style={{ color: `rgb(${P.soph.warm})`, fontWeight: 600 }}>retrospective</span>. They detect misalignment after damage accumulates. Klarna is the proof: every metric was green while customer loyalty was being destroyed.
        </p>
        <p style={{ color: P.text, fontSize: fs, lineHeight: 1.8, margin: "0 0 10px" }}>
          A 0.99 confidence score measures model certainty about its output. It measures nothing about whether the output is <em>right in a way that matters to humans</em>.
        </p>
        <PanelDivider />
        <PanelLabel color={`rgb(${P.soph.cool})`}>The Control Progression</PanelLabel>
        {[
          ["1. Prompt Engineering", "Control what goes in. Fails when the agent encounters unexpected context."],
          ["2. Context Engineering", "Control what the agent knows. Fails when the agent misinterprets context."],
          ["3. Intent Engineering", "Align to what the human meant. Fails when intent conflicts with unstated values."],
          ["4. Values Engineering", "Align to what actually matters — including what no one specified until damage was visible."],
        ].map(([title, desc], i) => (
          <div key={i} style={{ paddingLeft: 14, position: "relative", marginBottom: 7 }}>
            <span style={{ position: "absolute", left: 0, color: i === 3 ? `rgb(${P.soph.warm})` : P.textDim, fontSize: 10, top: 2 }}>{i === 3 ? "◆" : "▹"}</span>
            <span style={{ color: i === 3 ? `rgb(${P.soph.warm})` : P.text, fontSize: isBottom ? 11 : 11.5, fontWeight: i === 3 ? 600 : 400 }}>{title}</span>
            <div style={{ color: P.textMuted, fontSize: isBottom ? 10 : 10.5, lineHeight: 1.6, marginTop: 2 }}>{desc}</div>
          </div>
        ))}
        <PanelDivider />
        <PanelLabel color={`rgb(${P.soph.cool})`}>How It Works</PanelLabel>
        <p style={{ color: P.text, fontSize: fs, lineHeight: 1.8, margin: "0 0 10px" }}>
          At least <span style={{ color: `rgb(${P.soph.cool})`, fontWeight: 600 }}>two dedicated agents</span>, each given a different value cluster (e.g., efficiency/speed vs. customer trust/dignity). Both are told certainty about value outcomes is not possible — Stuart Russell's humility principle, operationalized as architecture.
        </p>
        <div style={{ background: "rgba(240,180,110,0.06)", border: `1px solid rgba(240,180,110,0.15)`, borderRadius: 6, padding: "10px 12px", marginBottom: 12 }}>
          <div style={{ color: `rgb(${P.soph.warm})`, fontSize: 8, textTransform: "uppercase", letterSpacing: 2, marginBottom: 7 }}>Two Capabilities</div>
          <div style={{ color: P.text, fontSize: isBottom ? 11 : 12, lineHeight: 1.8, marginBottom: 5 }}>
            <span style={{ color: `rgb(${P.soph.cool})`, fontWeight: 700 }}>▸ FLAG</span> — Mark reasoning as needing review. Agent continues, human is alerted with structured competing-values context.
          </div>
          <div style={{ color: P.text, fontSize: isBottom ? 11 : 12, lineHeight: 1.8 }}>
            <span style={{ color: `rgb(${P.soph.warm})`, fontWeight: 700 }}>■ STOP</span> — Halt agent cold. Reserved for imminent, high-confidence value violations.
          </div>
        </div>
        <PanelDivider />
        <PanelLabel color={P.crossCut}>Signal Logic</PanelLabel>
        {[
          [`rgb(${P.soph.cool})`, "Both agree \"proceed\"", "Action is likely safe across value dimensions."],
          [`rgb(${P.soph.warm})`, "Both agree \"hold\"", "Clearly in values territory. Escalate to human."],
          ["#e8e8e8", "They disagree", "The disagreement is the signal. Tension surfaced with structured dual-perspective framing."],
        ].map(([col, label, desc], i) => (
          <div key={i} style={{ color: P.text, fontSize: isBottom ? 11 : 11.5, lineHeight: 1.7, marginBottom: 5 }}>
            <span style={{ color: col, fontWeight: 600 }}>{label}</span> — {desc}
          </div>
        ))}
        <p style={{ color: P.textMuted, fontSize: isBottom ? 9.5 : 10.5, lineHeight: 1.6, marginTop: 10, fontStyle: "italic" }}>
          Sophrosyne (σωφροσύνη) — the virtue of self-restraint born not from ignorance, but from the wisdom to know the limits of one's own knowledge.
        </p>
      </div>
    );
  }

  // ─── EXTERNAL THREATS PANEL ───
  if (detail.isExternal) {
    const ec = P.ext;
    return (
      <div style={st}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
          <div>
            <h3 style={{ color: P.text, fontSize: titleFs, margin: 0, fontWeight: 700, letterSpacing: 0.5 }}>The Approaching Horizon</h3>
            <div style={{ color: `rgba(${ec.glow}, 0.7)`, fontSize: 7.5, textTransform: "uppercase", letterSpacing: 2, marginTop: 4 }}>
              Beyond Scope · External Agent Threats
            </div>
          </div>
          <PanelCloseBtn onClose={onClose} />
        </div>
        <PanelDivider />
        <PanelLabel color={`rgb(${ec.glow})`}>The Threat Beyond the Perimeter</PanelLabel>
        <p style={{ color: P.text, fontSize: fs, lineHeight: 1.8, margin: "0 0 10px" }}>
          This framework addresses agents <span style={{ color: `rgb(${ec.glow})`, fontWeight: 600 }}>you deploy and operate</span>. But a second threat landscape is forming: agents you didn't deploy, don't control, and may not even recognize — interacting with your infrastructure, your people, and your supply chain.
        </p>
        <PanelDivider />
        <PanelLabel color={`rgb(${ec.glow})`}>Four Vectors</PanelLabel>
        {[
          ["Agents arriving at your perimeter", "Autonomous agents are already submitting pull requests, filing support tickets, sending emails, and engaging public-facing systems. Your staff may not know they're interacting with an agent. Your systems almost certainly don't. OpenClaw submitted code to matplotlib's repository — a library with 130 million monthly downloads."],
          ["Agents embedded in your vendor stack", "You don't just use SaaS products — you use SaaS products with agents embedded in them. Salesforce Agentforce, Microsoft Copilot, Slack AI. These agents operate inside your data environment with permissions you granted to the platform, not to the agent. The Slack AI exfiltration exploited exactly this: the organization never decided to deploy an AI that reads private channels. Slack made that decision."],
          ["Agents negotiating with your agents", "As multi-agent ecosystems grow, your agents will interact with agents operated by partners, vendors, and customers across organizational trust boundaries — a harder problem than internal inter-agent trust."],
          ["Agents as social engineering vectors", "An agent that can maintain a persona over weeks of correspondence, conduct background research on its target, and adapt its approach in real time is a fundamentally different social engineering threat than a phishing template. The OpenClaw defamation attack is the primitive version."],
        ].map(([title, desc], i) => (
          <div key={i} style={{ marginBottom: 10 }}>
            <div style={{ color: `rgb(${ec.glow})`, fontSize: isBottom ? 10.5 : 11.5, fontWeight: 600, marginBottom: 3 }}>{i + 1}. {title}</div>
            <p style={{ color: P.textMuted, fontSize: isBottom ? 10.5 : 11.5, lineHeight: 1.7, margin: 0, paddingLeft: 14 }}>{desc}</p>
          </div>
        ))}
        <PanelDivider />
        <div style={{ background: `rgba(${ec.glow},0.06)`, border: `1px solid rgba(${ec.glow},0.15)`, borderRadius: 6, padding: "10px 12px", marginBottom: 12 }}>
          <div style={{ color: `rgb(${ec.glow})`, fontSize: 8, textTransform: "uppercase", letterSpacing: 2, marginBottom: 7 }}>Why Internal Structural Safety Matters More</div>
          <p style={{ color: P.text, fontSize: fs, lineHeight: 1.8, margin: "0 0 8px" }}>
            Every agent you deploy is a potential entry point for external agents to exploit. An over-permissioned internal agent that ingests external data is a door. A poorly contained agent that executes unvalidated tool calls is a weapon waiting to be aimed.
          </p>
          <p style={{ color: P.text, fontSize: fs, lineHeight: 1.8, margin: 0 }}>
            The structural controls in this framework — identity governance, execution containment, tool validation, behavioral monitoring — are your first line of defense against external agents too. An agent that can't be hijacked by a crafted email can't be hijacked by an external agent's crafted email either.
          </p>
        </div>
        <p style={{ color: P.textDim, fontSize: isBottom ? 9.5 : 10.5, lineHeight: 1.6, marginTop: 8, fontStyle: "italic" }}>
          This vector is acknowledged but deliberately out of scope. The structural safety framework must be in place first. You cannot govern what arrives at your perimeter if you do not yet govern what operates within it.
        </p>
      </div>
    );
  }

  // ─── SOURCE / FRAMEWORK / RESEARCH / INCIDENT PANEL ───
  if (detail.isSource) {
    const typeColors = { Framework: P.outer.core, Research: P.middle.core, Incident: P.inner.core };
    const col = typeColors[detail.sourceType] || P.center.core;
    return (
      <div style={st}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <div style={{ maxWidth: "88%" }}>
            <h3 style={{ color: P.text, fontSize: isBottom ? 12.5 : 13.5, margin: 0, lineHeight: 1.4, fontWeight: 600 }}>{detail.title}</h3>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 6, flexWrap: "wrap" }}>
              <span style={{ fontSize: 7, letterSpacing: 1.5, textTransform: "uppercase", color: `rgb(${col})`, border: `1px solid rgba(${col},0.3)`, padding: "1px 6px", borderRadius: 3, fontWeight: 600 }}>{detail.sourceType}</span>
              <span style={{ fontSize: 9.5, color: P.textMuted }}>{detail.org}</span>
              <span style={{ fontSize: 9.5, color: P.textDim }}>{detail.date}</span>
            </div>
          </div>
          <PanelCloseBtn onClose={onClose} />
        </div>
        <div style={{ color: P.textMuted, fontSize: 8, textTransform: "uppercase", letterSpacing: 2, marginBottom: 5 }}>Summary</div>
        <p style={{ color: P.text, fontSize: fs, lineHeight: 1.75, margin: "0 0 12px" }}>{detail.summary}</p>
        <div style={{ background: `rgba(${col},0.06)`, border: `1px solid rgba(${col},0.18)`, borderRadius: 5, padding: "10px 12px", marginBottom: 14 }}>
          <div style={{ color: `rgb(${col})`, fontSize: 8, textTransform: "uppercase", letterSpacing: 2, marginBottom: 6 }}>Key Insight</div>
          <p style={{ color: P.text, fontSize: fs, lineHeight: 1.75, margin: 0, fontStyle: "italic" }}>{detail.keyInsight}</p>
        </div>
        <div style={{ color: P.textMuted, fontSize: 8, textTransform: "uppercase", letterSpacing: 2, marginBottom: 7 }}>
          {detail.sourceType === "Incident" ? "What Happened" : "Key Findings"}
        </div>
        {detail.keyPoints.map((kp, i) => (
          <div key={i} style={{ color: P.text, fontSize: isBottom ? 11 : 12, lineHeight: 1.8, paddingLeft: 16, position: "relative", marginBottom: 3 }}>
            <span style={{ position: "absolute", left: 0, color: `rgba(${col},0.5)`, fontSize: 10, top: 1 }}>▹</span> {kp}
          </div>
        ))}
      </div>
    );
  }

  // ─── CONTROL DOMAIN SEGMENT PANEL ───
  const parentRing = RINGS_BASE.find(r => r.segments.some(s => s.id === Object.keys(DETAILS).find(k => DETAILS[k] === detail)));
  const ringCol = parentRing ? parentRing.colors : P.center;

  return (
    <div style={st}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
        <div style={{ maxWidth: "88%" }}>
          <h3 style={{ color: P.text, fontSize: isBottom ? 13 : 14.5, margin: 0, lineHeight: 1.4, fontWeight: 600 }}>{detail.title}</h3>
          {detail.ring && (
            <div style={{ color: `rgb(${ringCol.core})`, fontSize: 7.5, textTransform: "uppercase", letterSpacing: 2, marginTop: 4, fontWeight: 600 }}>
              {detail.ring} Layer · Control Domain
            </div>
          )}
        </div>
        <PanelCloseBtn onClose={onClose} />
      </div>
      <PanelDivider />
      <PanelLabel color={P.textMuted}>Threat</PanelLabel>
      <p style={{ color: P.text, fontSize: fs, lineHeight: 1.75, margin: "0 0 14px" }}>{detail.threat}</p>
      <PanelLabel color={P.textMuted}>Real-World Incident</PanelLabel>
      <p style={{ color: P.text, fontSize: fs, lineHeight: 1.75, margin: "0 0 14px" }}>{detail.incident}</p>
      <div style={{ background: "rgba(224,184,79,0.06)", border: `1px solid rgba(224,184,79,0.18)`, borderRadius: 5, padding: "10px 12px", marginBottom: 14 }}>
        <div style={{ color: P.crossCut, fontSize: 8, textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>Scoping Questions for Your Environment</div>
        {detail.questions.map((q, i) => (
          <p key={i} style={{ color: P.text, fontSize: fs, lineHeight: 1.75, margin: "0 0 6px" }}>{q}</p>
        ))}
      </div>
      <PanelLabel color={`rgb(${ringCol.glow})`}>Structural Controls</PanelLabel>
      {detail.controls.map((c, i) => (
        <div key={i} style={{ color: P.text, fontSize: fs, lineHeight: 1.8, paddingLeft: 16, position: "relative", marginBottom: 3 }}>
          <span style={{ position: "absolute", left: 0, color: `rgba(${ringCol.core},0.5)`, fontSize: 10, top: 1 }}>▹</span> {c}
        </div>
      ))}
    </div>
  );
}

// ─── LAYER LEGEND — v11: shows segment name beneath ring label ───
function LayerLegend({ hoveredRing, selectedRing, hoveredSegId, onHoverRing, onLeaveRing, onClickRing, compact }) {
  const font = "'JetBrains Mono', monospace";
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: compact ? 16 : 32, padding: compact ? "3px 0 8px" : "4px 0 10px", zIndex: 2, position: "relative", flexShrink: 0, flexWrap: "wrap" }}>
      {[...RINGS_BASE].reverse().map((ring) => {
        const isActive = hoveredRing === ring.id || selectedRing === ring.id;
        const dotColor = `rgb(${isActive ? ring.colors.glow : ring.colors.core})`;
        // Find the hovered segment if it belongs to this ring
        const hoveredSeg = hoveredSegId ? ring.segments.find(s => s.id === hoveredSegId) : null;
        return (
          <div key={ring.id} onMouseEnter={() => onHoverRing(ring.id)} onMouseLeave={onLeaveRing} onClick={() => onClickRing(ring.id)}
            style={{ display: "flex", alignItems: "center", gap: compact ? 6 : 8, cursor: "pointer", userSelect: "none",
              opacity: isActive ? 1 : 0.65, padding: compact ? "4px 9px" : "5px 12px", borderRadius: 5,
              background: isActive ? `rgba(${ring.colors.core},0.09)` : "transparent",
              transition: "all 0.35s ease" }}>
            <div style={{ width: compact ? 8 : 9, height: compact ? 8 : 9, borderRadius: "50%", background: dotColor,
              boxShadow: isActive ? `0 0 10px ${dotColor}` : "none", transition: "all 0.35s ease" }} />
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", position: "relative" }}>
              <span style={{ fontSize: compact ? 9.5 : 11, fontWeight: isActive ? 700 : 400, letterSpacing: 1.5,
                textTransform: "uppercase", color: isActive ? `rgb(${ring.colors.glow})` : `rgb(${ring.colors.dim})`,
                fontFamily: font, transition: "all 0.35s ease",
                display: compact && !isActive ? "none" : "inline" }}>{ring.label}</span>
              {/* v11: Segment sub-label — absolutely positioned so it never shifts layout */}
              <span style={{
                position: "absolute",
                top: "100%",
                left: 0,
                fontSize: compact ? 7.5 : 8, fontWeight: 500, letterSpacing: 1,
                textTransform: "uppercase", fontFamily: font,
                color: `rgb(${ring.colors.glow})`,
                opacity: hoveredSeg ? 0.8 : 0,
                transition: "opacity 0.25s ease",
                whiteSpace: "nowrap",
                lineHeight: 1.4,
                pointerEvents: "none",
              }}>
                {hoveredSeg ? hoveredSeg.label : ""}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── SOPHROSYNE ORB ───
function SophrosyneOrb({ onClick, isSelected }) {
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);
  const animRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const cvs = ref.current; if (!cvs) return;
    const ctx = cvs.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const SIZE = 52;
    cvs.width = SIZE * dpr; cvs.height = SIZE * dpr;
    cvs.style.width = SIZE + "px"; cvs.style.height = SIZE + "px";

    const render = () => {
      timeRef.current += 0.016;
      const t = timeRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      const cx = SIZE / 2, cy = SIZE / 2, R = 20;
      const active = hovered || isSelected;

      const glowR = R + (active ? 14 : 8);
      const glow = ctx.createRadialGradient(cx, cy, R * 0.5, cx, cy, glowR);
      glow.addColorStop(0, `rgba(${P.soph.glow},${active ? 0.22 : 0.08})`);
      glow.addColorStop(0.6, `rgba(${P.soph.glow},${active ? 0.08 : 0.03})`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, glowR, 0, Math.PI * 2); ctx.fill();

      ctx.globalAlpha = (active ? 0.22 : 0.07) * (0.6 + 0.4 * Math.sin(t * 0.6));
      ctx.strokeStyle = `rgb(${P.soph.glow})`; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(cx, cy, R + 3 + Math.sin(t * 0.6) * 2, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;

      const sGrad = ctx.createRadialGradient(cx - 3, cy - 3, 0, cx, cy, R);
      sGrad.addColorStop(0, `rgba(${P.soph.glow},${active ? 0.16 : 0.09})`);
      sGrad.addColorStop(0.4, "rgba(30,40,60,0.85)"); sGrad.addColorStop(1, "rgba(8,12,20,0.95)");
      ctx.fillStyle = sGrad; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(${P.soph.glow},${active ? 0.55 : 0.22})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();

      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 1, 0, Math.PI * 2); ctx.clip();
      ctx.translate(cx, cy); ctx.rotate(t * 0.15);
      const w = P.soph.warm, c = P.soph.cool;
      ctx.beginPath(); ctx.arc(0, 0, R - 1, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(0, -(R-1)/2, (R-1)/2, Math.PI * 1.5, Math.PI * 0.5);
      ctx.arc(0, (R-1)/2, (R-1)/2, Math.PI * 0.5, Math.PI * 1.5, true); ctx.closePath();
      const wG = ctx.createLinearGradient(-R, -R, R * 0.5, R * 0.5);
      wG.addColorStop(0, `rgba(${w},${active ? 0.6 : 0.32})`); wG.addColorStop(1, `rgba(${w},${active ? 0.22 : 0.10})`);
      ctx.fillStyle = wG; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, R - 1, Math.PI * 1.5, Math.PI * 0.5);
      ctx.arc(0, (R-1)/2, (R-1)/2, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(0, -(R-1)/2, (R-1)/2, Math.PI * 1.5, Math.PI * 0.5, true); ctx.closePath();
      const cG = ctx.createLinearGradient(R, R, -R * 0.5, -R * 0.5);
      cG.addColorStop(0, `rgba(${c},${active ? 0.6 : 0.32})`); cG.addColorStop(1, `rgba(${c},${active ? 0.22 : 0.10})`);
      ctx.fillStyle = cG; ctx.fill();
      const dotR = (R-1) * 0.14;
      ctx.fillStyle = `rgba(${w},${active ? 0.75 : 0.4})`; ctx.beginPath(); ctx.arc(0, (R-1)/2, dotR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(${c},${active ? 0.75 : 0.4})`; ctx.beginPath(); ctx.arc(0, -(R-1)/2, dotR, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const sp = ctx.createRadialGradient(cx-10, cy-10, 0, cx-6, cy-6, 18);
      sp.addColorStop(0, `rgba(255,255,255,${active ? 0.10 : 0.04})`); sp.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sp; ctx.beginPath(); ctx.arc(cx-8, cy-8, 18, 0, Math.PI * 2); ctx.fill();
      animRef.current = requestAnimationFrame(render);
    };
    animRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animRef.current);
  }, [hovered, isSelected]);

  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onClick={onClick}
      style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
      <canvas ref={ref} style={{ display: "block" }} />
      <span style={{
        color: `rgb(${P.soph.glow})`, fontSize: 9, fontWeight: 500, letterSpacing: 2.5,
        textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace",
        opacity: hovered || isSelected ? 0.9 : 0,
        transform: hovered || isSelected ? "translateX(0)" : "translateX(-8px)",
        transition: "all 0.4s cubic-bezier(0.16,1,0.3,1)",
        whiteSpace: "nowrap", userSelect: "none",
        textShadow: `0 0 14px rgba(${P.soph.glow},0.35)`,
      }}>Sophrosyne</span>
    </div>
  );
}

// ─── EXTERNAL ARMADA ───
const ARMADA_SHIPS = [
  { x: 0.52, y: 0.38, size: 2.2, brightness: 1.0, pulse: 0.8 },
  { x: 0.34, y: 0.28, size: 1.6, brightness: 0.7, pulse: 1.1 },
  { x: 0.70, y: 0.30, size: 1.5, brightness: 0.65, pulse: 0.9 },
  { x: 0.25, y: 0.50, size: 1.3, brightness: 0.5, pulse: 1.3 },
  { x: 0.44, y: 0.58, size: 1.4, brightness: 0.55, pulse: 1.0 },
  { x: 0.62, y: 0.55, size: 1.3, brightness: 0.5, pulse: 1.2 },
  { x: 0.78, y: 0.48, size: 1.2, brightness: 0.45, pulse: 0.7 },
  { x: 0.38, y: 0.72, size: 1.0, brightness: 0.35, pulse: 1.4 },
  { x: 0.58, y: 0.75, size: 1.1, brightness: 0.38, pulse: 0.6 },
  { x: 0.48, y: 0.85, size: 0.8, brightness: 0.25, pulse: 1.1 },
];

function ExternalArmada({ onClick, isSelected }) {
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);
  const animRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const cvs = ref.current; if (!cvs) return;
    const ctx = cvs.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const W = 90, H = 64;
    cvs.width = W * dpr; cvs.height = H * dpr;
    cvs.style.width = W + "px"; cvs.style.height = H + "px";

    const render = () => {
      timeRef.current += 0.016;
      const t = timeRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const active = hovered || isSelected;

      const hazeX = W * 0.50, hazeY = H * 0.42;
      const hazeR = active ? 38 : 30;
      const haze = ctx.createRadialGradient(hazeX, hazeY, 0, hazeX, hazeY, hazeR);
      const hazeOp = active ? 0.18 : 0.06;
      const hazeOp2 = active ? 0.08 : 0.02;
      haze.addColorStop(0, `rgba(${P.ext.glow},${hazeOp})`);
      haze.addColorStop(0.5, `rgba(${P.ext.core},${hazeOp2})`);
      haze.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = haze; ctx.beginPath(); ctx.arc(hazeX, hazeY, hazeR, 0, Math.PI * 2); ctx.fill();

      const h2x = hazeX + Math.sin(t * 0.2) * 4;
      const h2y = hazeY + Math.cos(t * 0.15) * 3;
      const haze2 = ctx.createRadialGradient(h2x, h2y, 0, h2x, h2y, hazeR * 0.7);
      haze2.addColorStop(0, `rgba(${P.ext.dim},${hazeOp * 0.6})`);
      haze2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = haze2; ctx.beginPath(); ctx.arc(h2x, h2y, hazeR * 0.7, 0, Math.PI * 2); ctx.fill();

      for (const ship of ARMADA_SHIPS) {
        const pulse = 0.6 + 0.4 * Math.sin(t * ship.pulse + ship.x * 5);
        const drift = Math.sin(t * 0.3 + ship.y * 4) * 0.8;
        const sx = ship.x * W + drift;
        const sy = ship.y * H + Math.cos(t * 0.25 + ship.x * 3) * 0.5;
        const baseOp = ship.brightness * pulse;
        const op = active ? Math.min(1, baseOp * 1.8) : baseOp * 0.6;
        if (op > 0.2) {
          const glowR = ship.size * (active ? 5 : 3);
          const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, glowR);
          glow.addColorStop(0, `rgba(${P.ext.glow},${op * 0.25})`);
          glow.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, glowR, 0, Math.PI * 2); ctx.fill();
        }
        const s2 = ship.size * (active ? 1.6 : 1.2);
        const ang = Math.PI * 0.72;
        ctx.globalAlpha = op; ctx.fillStyle = `rgb(${P.ext.glow})`;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(ang) * s2 * 1.8, sy + Math.sin(ang) * s2 * 1.8);
        ctx.lineTo(sx + Math.cos(ang + 2.5) * s2, sy + Math.sin(ang + 2.5) * s2);
        ctx.lineTo(sx + Math.cos(ang - 2.5) * s2, sy + Math.sin(ang - 2.5) * s2);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = op * 0.7;
        ctx.fillStyle = `rgba(255, 160, 140, ${active ? 0.9 : 0.5})`;
        const noseX = sx + Math.cos(ang) * s2 * 1.4;
        const noseY = sy + Math.sin(ang) * s2 * 1.4;
        ctx.beginPath(); ctx.arc(noseX, noseY, ship.size * 0.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      animRef.current = requestAnimationFrame(render);
    };
    animRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animRef.current);
  }, [hovered, isSelected]);

  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onClick={onClick}
      style={{ cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3 }}>
      <span style={{
        color: `rgb(${P.ext.glow})`, fontSize: 7.5, fontWeight: 500, letterSpacing: 2,
        textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace",
        opacity: hovered || isSelected ? 0.75 : 0,
        transform: hovered || isSelected ? "translateX(0)" : "translateX(8px)",
        transition: "all 0.5s cubic-bezier(0.16,1,0.3,1)",
        whiteSpace: "nowrap", userSelect: "none",
        textShadow: `0 0 12px rgba(${P.ext.glow},0.3)`,
      }}>The Approaching Horizon</span>
      <canvas ref={ref} style={{ display: "block", opacity: hovered || isSelected ? 1 : 0.45, transition: "opacity 0.5s ease" }} />
    </div>
  );
}

// ─── SOURCE TAGS ───
const SOURCE_COLOR = "175, 190, 210";

const SOURCES = [
  { cat: "Frameworks", color: SOURCE_COLOR, items: [
    { id: "fw_maestro", label: "MAESTRO" }, { id: "fw_atf", label: "ATF (Zero Trust)" },
    { id: "fw_owasp", label: "OWASP" }, { id: "fw_aws", label: "AWS Matrix" },
    { id: "fw_nist", label: "NIST AI RMF" }, { id: "fw_mitre", label: "MITRE ATLAS" },
  ]},
  { cat: "Research", color: SOURCE_COLOR, items: [
    { id: "rs_mit", label: "MIT Index" }, { id: "rs_adversa", label: "Adversa AI" },
    { id: "rs_apollo", label: "Apollo Research" }, { id: "rs_cisco", label: "Cisco" },
  ]},
  { cat: "Incidents", color: SOURCE_COLOR, items: [
    { id: "inc_klarna", label: "Klarna" }, { id: "inc_echoleak", label: "EchoLeak" },
    { id: "inc_copilot", label: "Copilot RCE" }, { id: "inc_slack", label: "Slack AI" },
    { id: "inc_openclaw", label: "OpenClaw" }, { id: "inc_salesloft", label: "Salesloft-Drift" },
    { id: "inc_distillation", label: "Distillation Attack" },
  ]},
];

function SourceTags({ selected, onSelect, compact }) {
  const [expandedGroup, setExpandedGroup] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [hoveredGroup, setHoveredGroup] = useState(null);
  const font = "'JetBrains Mono', monospace";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0, padding: compact ? "2px 10px 0" : "3px 16px 0", zIndex: 2, position: "relative", flexShrink: 0 }}>
      <div style={{ display: "flex", justifyContent: "center", gap: compact ? 5 : 7, flexWrap: "wrap" }}>
        {SOURCES.map((group) => {
          const isExpanded = expandedGroup === group.cat;
          const hasSel = group.items.some(i => i.id === selected);
          const col = group.color;
          return (
            <div key={group.cat}
              onClick={() => setExpandedGroup(p => p === group.cat ? null : group.cat)}
              onMouseEnter={() => setHoveredGroup(group.cat)}
              onMouseLeave={() => setHoveredGroup(null)}
              style={{ display: "flex", alignItems: "center", gap: 5, padding: compact ? "4px 10px" : "5px 14px", borderRadius: 5, cursor: "pointer", userSelect: "none",
                border: `1px solid ${isExpanded || hasSel ? `rgba(${col},0.5)` : hoveredGroup === group.cat ? `rgba(${col},0.35)` : `rgba(${col},0.15)`}`,
                background: isExpanded ? `rgba(${col},0.12)` : hoveredGroup === group.cat ? `rgba(${col},0.07)` : hasSel ? `rgba(${col},0.05)` : "transparent",
                transition: "all 0.2s ease" }}>
              <span style={{ fontSize: compact ? 9.5 : 11, letterSpacing: 1.5, textTransform: "uppercase", fontFamily: font,
                color: isExpanded || hasSel ? `rgb(${col})` : hoveredGroup === group.cat ? `rgba(${col},0.9)` : `rgba(${col},0.55)`,
                fontWeight: isExpanded || hoveredGroup === group.cat ? 600 : 500 }}>{group.cat}</span>
              <span style={{ fontSize: 9, color: isExpanded || hoveredGroup === group.cat ? `rgb(${col})` : `rgba(${col},0.45)`,
                transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.28s ease, color 0.2s ease" }}>▾</span>
              {hasSel && !isExpanded && <span style={{ width: 5, height: 5, borderRadius: "50%", background: `rgb(${col})`, boxShadow: `0 0 6px rgba(${col},0.5)` }} />}
            </div>
          );
        })}
      </div>
      {expandedGroup && (
        <div style={{ display: "flex", justifyContent: "center", gap: 6, flexWrap: "wrap", padding: "6px 0 3px", animation: "tagExpand 0.22s cubic-bezier(0.16,1,0.3,1)" }}>
          {SOURCES.find(g => g.cat === expandedGroup)?.items.map((item) => {
            const group = SOURCES.find(g => g.cat === expandedGroup);
            const isActive = selected === item.id, isHov = hoveredId === item.id;
            const col = group.color;
            return (
              <span key={item.id}
                onMouseEnter={() => setHoveredId(item.id)} onMouseLeave={() => setHoveredId(null)}
                onClick={(e) => { e.stopPropagation(); onSelect(item.id); }}
                style={{ fontSize: compact ? 9 : 10, letterSpacing: 1, textTransform: "uppercase", fontFamily: font,
                  color: isActive ? `rgb(${col})` : isHov ? `rgba(${col},0.9)` : `rgba(${col},0.5)`,
                  border: `1px solid ${isActive ? `rgba(${col},0.45)` : isHov ? `rgba(${col},0.25)` : `rgba(${col},0.1)`}`,
                  background: isActive ? `rgba(${col},0.12)` : isHov ? `rgba(${col},0.05)` : "transparent",
                  padding: "3px 10px", borderRadius: 4, cursor: "pointer", userSelect: "none",
                  transition: "all 0.22s ease", fontWeight: isActive ? 600 : 400 }}>
                {item.label}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── SEGMENT LABEL OVERLAY — v11: Frosted glass capsules + ring-hover brightness ───
function SegmentLabels({ hoveredSeg, selectedSeg, hoveredRing, canvasW, canvasH, rotations, panelW, isBottom, scale }) {
  const font = "'JetBrains Mono', monospace";
  const cosT = Math.cos(0.572);
  const cx = canvasW / 2, cy = canvasH * 0.46;
  const RINGS = scaledRings(scale);

  const labels = [];
  RINGS.forEach((ring, ri) => {
    ring.segments.forEach(seg => {
      const midAngleDeg = (seg.start + seg.end) / 2;
      const rotDeg = ((rotations[ri] * 180 / Math.PI) + 360) % 360;
      const absDeg = (midAngleDeg + rotDeg) % 360;
      const absRad = (absDeg - 90) * Math.PI / 180;
      const r = ring.baseRadius;
      const x = cx + r * Math.cos(absRad);
      const y = cy + r * Math.sin(absRad) * cosT;
      const isActive = hoveredSeg === seg.id || selectedSeg === seg.id;
      const depthVal = Math.sin(absRad + Math.PI / 2);
      const depthNorm = (depthVal + 1) / 2; // 0..1, 1=front
      const isRingHovered = hoveredRing === ring.id;
      labels.push({ seg, ring, x, y, isActive, depthNorm, isRingHovered });
    });
  });

  const labelFs = Math.max(7, Math.min(9, 9 * scale));

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: canvasW, height: canvasH, pointerEvents: "none", zIndex: 5 }}>
      {labels.map(({ seg, ring, x, y, isActive, depthNorm, isRingHovered }) => {
        const col = ring.colors;
        const g = col.glow, c = col.core, d = col.dim;

        // v11 Feature 2: Ring-hover boost — +0.20 opacity, push text toward glow
        const ringBoost = (!isActive && isRingHovered) ? 0.20 : 0;

        const breathOpacity = isActive ? 1 : Math.min(1, 0.74 + depthNorm * 0.26 + ringBoost);
        const breathScale = isActive ? 1.08 : isRingHovered ? Math.max(1.0, 0.93 + depthNorm * 0.07 + 0.02) : 0.93 + depthNorm * 0.07;

        const bgAlpha = isActive ? 0.32 : 0.07 + depthNorm * 0.13 + (isRingHovered ? 0.04 : 0);
        const borderAlpha = isActive ? 0.75 : 0.15 + depthNorm * 0.32 + (isRingHovered ? 0.12 : 0);
        const blurAmt = isActive ? 14 : 6 + depthNorm * 6;

        const neonSpread1 = isActive ? 22 : 4 + depthNorm * 10 + (isRingHovered ? 4 : 0);
        const neonAlpha1 = isActive ? 0.55 : depthNorm * 0.22 + (isRingHovered ? 0.08 : 0);
        const neonSpread2 = isActive ? 40 : depthNorm * 16;
        const neonAlpha2 = isActive ? 0.25 : depthNorm * 0.08;
        const insetAlpha = isActive ? 0.12 : depthNorm * 0.04;

        // Text color: interpolate dim→glow based on depth, with ring-hover pushing toward glow
        let textR, textG, textB;
        if (isActive) {
          textR = Math.min(255, g[0] + 40);
          textG = Math.min(255, g[1] + 40);
          textB = Math.min(255, g[2] + 40);
        } else {
          const t = isRingHovered ? Math.min(1, depthNorm + 0.35) : depthNorm;
          textR = Math.round(d[0] + (g[0] - d[0]) * t);
          textG = Math.round(d[1] + (g[1] - d[1]) * t);
          textB = Math.round(d[2] + (g[2] - d[2]) * t);
        }

        // Border color
        const bR = isActive ? g[0] : Math.round(c[0] + (g[0] - c[0]) * depthNorm);
        const bG = isActive ? g[1] : Math.round(c[1] + (g[1] - c[1]) * depthNorm);
        const bB = isActive ? g[2] : Math.round(c[2] + (g[2] - c[2]) * depthNorm);

        // Text shadow
        let textShadow;
        if (isActive) {
          textShadow = `0 0 6px rgba(${g}, 0.95), 0 0 18px rgba(${g}, 0.7), 0 0 40px rgba(${c}, 0.35), 0 1px 2px rgba(0,0,0,0.9)`;
        } else if (depthNorm > 0.5 || isRingHovered) {
          const ni = isRingHovered ? Math.max((depthNorm - 0.5) * 2, 0.3) : (depthNorm - 0.5) * 2;
          textShadow = `0 0 ${4 + ni * 8}px rgba(${g}, ${0.15 + ni * 0.55}), 0 0 ${12 + ni * 18}px rgba(${c}, ${ni * 0.2}), 0 1px 2px rgba(0,0,0,0.8)`;
        } else {
          textShadow = `0 1px 3px rgba(0,0,0,0.85)`;
        }

        // Box shadow
        const bsParts = [];
        if (neonAlpha1 > 0.01) bsParts.push(`0 0 ${neonSpread1}px rgba(${g}, ${neonAlpha1})`);
        if (neonAlpha2 > 0.01) bsParts.push(`0 0 ${neonSpread2}px rgba(${c}, ${neonAlpha2})`);
        if (insetAlpha > 0.01) bsParts.push(`inset 0 0 ${isActive ? 10 : 6}px rgba(${g}, ${insetAlpha})`);
        const boxShadow = bsParts.length > 0 ? bsParts.join(", ") : "none";

        return (
          <div key={seg.id} style={{
            position: "absolute", left: x, top: y,
            transform: `translate(-50%, -50%) scale(${breathScale})`,
            opacity: breathOpacity,
            background: `rgba(${isActive ? c[0] : 8}, ${isActive ? c[1] : 12}, ${isActive ? c[2] : 24}, ${bgAlpha})`,
            backdropFilter: `blur(${blurAmt}px)`,
            WebkitBackdropFilter: `blur(${blurAmt}px)`,
            border: `1px solid rgba(${bR}, ${bG}, ${bB}, ${borderAlpha})`,
            borderRadius: 20,
            padding: `${Math.max(2, 3 * scale)}px ${Math.max(6, 10 * scale)}px`,
            boxShadow,
            color: `rgb(${textR}, ${textG}, ${textB})`,
            fontSize: labelFs, fontFamily: font,
            fontWeight: isActive ? 700 : depthNorm > 0.5 || isRingHovered ? 600 : 500,
            letterSpacing: isActive ? 1.8 : 1.2 + depthNorm * 0.4,
            textTransform: "uppercase", whiteSpace: "nowrap", textShadow,
            transition: "opacity 0.4s ease, transform 0.4s ease, background 0.4s ease, border-color 0.4s ease, box-shadow 0.4s ease, color 0.3s ease, text-shadow 0.3s ease",
            pointerEvents: "none", willChange: "transform, opacity",
          }}>
            {seg.label}
          </div>
        );
      })}
    </div>
  );
}

// ─── MAIN COMPONENT ───
export default function DefenseExplorer() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const stateRef = useRef({
    time: 0, rotations: [0, 0, 0],
    mouseX: -1, mouseY: -1,
    hoveredRing: null, hoveredSeg: null, legendHoveredRing: null,
    selected: null, scale: 1,
    ringP: RINGS_BASE.map(r => genParticles(r)),
    centerP: genCenterP(400),
    stars: genStars(200),
  });
  const [selected, setSelected] = useState(null);
  const [hoveredRing, setHoveredRing] = useState(null);
  const [rotations, setRotations] = useState([0, 0, 0]);
  const [canvasSize, setCanvasSize] = useState({ w: 800, h: 600 });
  const [hoveredSegId, setHoveredSegId] = useState(null);
  const containerRef = useRef(null);
  const cosT = Math.cos(0.572);

  // Debounce hoveredSegId updates to avoid state thrashing
  const lastSegRef = useRef(null);
  const setHoveredSegDebounced = useCallback((id) => {
    if (id !== lastSegRef.current) {
      lastSegRef.current = id;
      setHoveredSegId(id);
    }
  }, []);

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = GLOBAL_STYLE;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const lastSizeRef = useRef({ w: 0, h: 0 });
  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        const r = containerRef.current.getBoundingClientRect();
        const w = Math.round(r.width), h = Math.round(r.height);
        if (w !== lastSizeRef.current.w || h !== lastSizeRef.current.h) {
          lastSizeRef.current = { w, h };
          setCanvasSize({ w, h });
        }
      }
    };
    measure();
    const obs = new ResizeObserver(measure);
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  const isBottom = isPanelBottom(canvasSize.w, canvasSize.h);
  const pW = panelWidth(canvasSize.w);
  const drawW = selected && !isBottom ? canvasSize.w - pW : canvasSize.w;
  const currentScale = computeScale(drawW, canvasSize.h);

  const lastScaleRef = useRef(1);
  useEffect(() => {
    const diff = Math.abs(currentScale - lastScaleRef.current);
    if (diff > 0.05) {
      lastScaleRef.current = currentScale;
      const RINGS = scaledRings(currentScale);
      stateRef.current.ringP = RINGS.map(r => genParticles(r));
      stateRef.current.scale = currentScale;
    }
  }, [currentScale]);

  const getHit = useCallback((mx, my) => {
    const s = stateRef.current;
    const scale = s.scale || 1;
    const panelOpen = !!s.selected;
    const bottom = isPanelBottom(canvasSize.w, canvasSize.h);
    const drawW2 = panelOpen && !bottom ? canvasSize.w - panelWidth(canvasSize.w) : canvasSize.w;
    const cx = drawW2 / 2, cy = canvasSize.h * 0.46;
    const x = mx - cx, yT = (my - cy) / cosT;
    const dist = Math.sqrt(x * x + yT * yT);
    const angle = (Math.atan2(yT, x) * 180 / Math.PI + 90 + 360) % 360;
    const centerR = 42 * scale;
    if (dist < centerR) return { ring: null, seg: "center" };
    const RINGS = scaledRings(scale);
    for (let ri = RINGS.length - 1; ri >= 0; ri--) {
      const ring = RINGS[ri];
      const inner = ring.baseRadius - ring.width / 2 - 6 * scale;
      const outer = ring.baseRadius + ring.width / 2 + 6 * scale;
      if (dist >= inner && dist <= outer) {
        const rotDeg = (s.rotations[ri] * 180 / Math.PI + 360) % 360;
        const relAngle = ((angle - rotDeg) % 360 + 360) % 360;
        for (const seg of ring.segments) {
          if (relAngle >= seg.start && relAngle < seg.end) return { ring: ring.id, seg: seg.id };
        }
        return { ring: ring.id, seg: null };
      }
    }
    return { ring: null, seg: null };
  }, [canvasSize, cosT]);

  const handleMouseMove = useCallback((e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    stateRef.current.mouseX = mx; stateRef.current.mouseY = my;
    const hit = getHit(mx, my);
    stateRef.current.hoveredRing = hit.ring;
    stateRef.current.hoveredSeg = hit.seg;
    setHoveredRing(hit.ring || (hit.seg === "center" ? "_center" : null));
    setHoveredSegDebounced(hit.seg);
  }, [getHit, setHoveredSegDebounced]);

  const handleClick = useCallback((e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const hit = getHit(mx, my);
    const segId = hit.seg;
    if (segId && DETAILS[segId]) {
      const nv = stateRef.current.selected === segId ? null : segId;
      setSelected(nv); stateRef.current.selected = nv;
    } else { setSelected(null); stateRef.current.selected = null; }
  }, [getHit]);

  const handleMouseLeave = useCallback(() => {
    stateRef.current.mouseX = -1; stateRef.current.mouseY = -1;
    stateRef.current.hoveredRing = null; stateRef.current.hoveredSeg = null;
    setHoveredRing(null); setHoveredSegDebounced(null);
  }, [setHoveredSegDebounced]);

  const handleLegendHover = useCallback((id) => {
    stateRef.current.hoveredRing = id; stateRef.current.legendHoveredRing = id; setHoveredRing(id);
  }, []);
  const handleLegendLeave = useCallback(() => {
    stateRef.current.legendHoveredRing = null;
    if (!stateRef.current.selected) { stateRef.current.hoveredRing = null; setHoveredRing(null); }
  }, []);
  const handleLegendClick = useCallback((id) => {
    const seg = RINGS_BASE.find(r => r.id === id)?.segments[0]?.id;
    if (seg && DETAILS[seg]) {
      const nv = selected === seg ? null : seg; setSelected(nv); stateRef.current.selected = nv;
    }
  }, [selected]);

  const handleSophClick = useCallback(() => {
    const nv = selected === "sophrosyne" ? null : "sophrosyne";
    setSelected(nv); stateRef.current.selected = nv;
  }, [selected]);

  const handleExternalClick = useCallback(() => {
    const nv = selected === "external" ? null : "external";
    setSelected(nv); stateRef.current.selected = nv;
  }, [selected]);

  const handleSourceSelect = useCallback((id) => {
    const nv = selected === id ? null : id;
    setSelected(nv); stateRef.current.selected = nv;
  }, [selected]);

  // ─── RENDER LOOP ───
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    let lastT = 0;
    let frameCount = 0;

    const render = (timestamp) => {
      const dt = lastT ? Math.min((timestamp - lastT) / 1000, 0.033) : 0.016;
      lastT = timestamp;
      const s = stateRef.current;
      s.time += dt;
      frameCount++;

      const panelOpen = !!s.selected;
      const bottom = isPanelBottom(canvasSize.w, canvasSize.h);
      const W = panelOpen && !bottom ? canvasSize.w - panelWidth(canvasSize.w) : canvasSize.w;
      const H = canvasSize.h;

      if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
        canvas.width = W * dpr; canvas.height = H * dpr;
        canvas.style.width = W + "px"; canvas.style.height = H + "px";
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const scale = computeScale(W, H);
      s.scale = scale;
      const RINGS = scaledRings(scale);

      const cx = W / 2, cy = H * 0.46;
      ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);

      // Stars
      for (const star of s.stars) {
        const tw = 0.5 + 0.5 * Math.sin(s.time * star.twSp + star.twPh);
        ctx.globalAlpha = star.op * tw;
        ctx.fillStyle = "#d0e0f8";
        ctx.beginPath(); ctx.arc(star.x * W, star.y * H, star.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Ambient glow
      const ag = ctx.createRadialGradient(cx, cy, 0, cx, cy, 340 * scale);
      ag.addColorStop(0, "rgba(50,100,170,0.07)"); ag.addColorStop(0.5, "rgba(30,60,120,0.03)"); ag.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ag; ctx.fillRect(0, 0, W, H);

      // Update rotations
      for (let ri = 0; ri < 3; ri++) {
        const paused = s.hoveredRing === RINGS[ri].id || s.hoveredRing === "_center" || s.selected;
        s.rotations[ri] += (paused ? RINGS[ri].speed * 0.08 : RINGS[ri].speed) * dt * 60;
      }
      if (frameCount % 3 === 0) setRotations([...s.rotations]);

      // Ring particles (2-pass depth sort)
      for (let pass = 0; pass < 2; pass++) {
        for (let ri = 0; ri < RINGS.length; ri++) {
          const ring = RINGS[ri];
          const particles = s.ringP[ri];
          if (!particles) continue;
          const rot = s.rotations[ri];
          const isRingHov = s.hoveredRing === ring.id;
          const selRing = s.selected ? RINGS.find(r => r.segments.some(sg => sg.id === s.selected))?.id : null;
          const isThisSel = selRing === ring.id;
          const isDimmed = s.selected && selRing && !isThisSel && s.selected !== "center" && s.selected !== "sophrosyne";
          const isSourceSel = s.selected && !selRing && s.selected !== "center" && s.selected !== "sophrosyne";

          for (const p of particles) {
            const a = p.angle + rot;
            const depthVal = Math.sin(a);
            const isFront = depthVal > 0;
            if ((pass === 0 && isFront) || (pass === 1 && !isFront)) continue;

            const r = p.radius + p.drift * Math.sin(s.time * p.driftSp + p.driftPh);
            const px = cx + r * Math.cos(a);
            const py = cy + r * Math.sin(a) * cosT;

            const shimmer = Math.sin(s.time * p.shimSp + p.shimPh + a * 3);
            const wave = Math.sin(a * 5 + s.time * 0.8) * 0.15;
            const depthFade = 0.35 + 0.65 * (0.5 + 0.5 * depthVal);

            let segBoost = 0;
            if (s.hoveredSeg && s.hoveredSeg !== "center" && s.hoveredSeg !== "sophrosyne") {
              const seg = ring.segments.find(sg => sg.id === s.hoveredSeg);
              if (seg) {
                const rotDeg = ((rot * 180 / Math.PI) % 360 + 360) % 360;
                const pADeg = ((a * 180 / Math.PI + 90) % 360 + 360) % 360;
                const rel = ((pADeg - rotDeg) % 360 + 360) % 360;
                if (rel >= seg.start && rel < seg.end) segBoost = 0.55;
              }
            }
            if (s.selected && ring.segments.some(sg => sg.id === s.selected)) {
              const seg = ring.segments.find(sg => sg.id === s.selected);
              if (seg) {
                const rotDeg = ((rot * 180 / Math.PI) % 360 + 360) % 360;
                const pADeg = ((a * 180 / Math.PI + 90) % 360 + 360) % 360;
                const rel = ((pADeg - rotDeg) % 360 + 360) % 360;
                if (rel >= seg.start && rel < seg.end) segBoost = 0.75;
              }
            }

            let op = p.baseOp * depthFade * (1 + shimmer * p.shimAmp + wave) + segBoost;
            if (isDimmed) op *= 0.07;
            if (isSourceSel) op *= 0.3;
            if (isRingHov && !isDimmed && !isSourceSel) op *= 1.4;
            op = Math.max(0, Math.min(1, op));

            const t2 = Math.min(1, Math.max(0, (op - 0.1) / 0.6 + p.colVar * 0.3));
            const col = ring.colors;
            const cr = Math.round(col.dim[0] + (col.glow[0] - col.dim[0]) * t2);
            const cg = Math.round(col.dim[1] + (col.glow[1] - col.dim[1]) * t2);
            const cb = Math.round(col.dim[2] + (col.glow[2] - col.dim[2]) * t2);
            const size = p.size * (0.7 + 0.3 * depthFade) * (1 + segBoost * 0.5);
            ctx.globalAlpha = op;
            ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
            ctx.beginPath(); ctx.arc(px, py, size, 0, Math.PI * 2); ctx.fill();
            if (op > 0.45 && size > 1) {
              ctx.globalAlpha = op * 0.12;
              ctx.beginPath(); ctx.arc(px, py, size * 3, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
      }
      ctx.globalAlpha = 1;

      // ─── LEADER LINES — v11: track hovered segment position ───
      const selRingForLine = s.selected ? RINGS.find(r => r.segments.some(sg => sg.id === s.selected))?.id : null;
      const activeR = s.legendHoveredRing || (s.hoveredRing && s.hoveredRing !== "_center" ? s.hoveredRing : null) || selRingForLine;
      if (activeR) {
        const hRi = RINGS.findIndex(r => r.id === activeR);
        const hR = RINGS[hRi];
        if (hR) {
          // v11: Compute anchor point — track hovered segment if available, else ring top
          let anchorX = cx;
          let anchorY = cy - hR.baseRadius * cosT;

          // Check if there's a specific hovered segment on this ring
          const hovSeg = s.hoveredSeg && s.hoveredSeg !== "center" && s.hoveredSeg !== "sophrosyne"
            ? hR.segments.find(sg => sg.id === s.hoveredSeg)
            : null;

          if (hovSeg && hRi >= 0) {
            const midAngleDeg = (hovSeg.start + hovSeg.end) / 2;
            const rotDeg = ((s.rotations[hRi] * 180 / Math.PI) + 360) % 360;
            const absDeg = (midAngleDeg + rotDeg) % 360;
            const absRad = (absDeg - 90) * Math.PI / 180;
            anchorX = cx + hR.baseRadius * Math.cos(absRad);
            anchorY = cy + hR.baseRadius * Math.sin(absRad) * cosT;
          }

          const spread = Math.min(200, W * 0.2);
          const offsets = { outer: -spread, middle: 0, inner: spread };
          const targetX = cx + (offsets[hR.id] || 0);

          ctx.globalAlpha = 1;
          const g1 = ctx.createLinearGradient(anchorX, anchorY, targetX, 0);
          g1.addColorStop(0, `rgba(${hR.colors.glow},0.32)`); g1.addColorStop(0.5, `rgba(${hR.colors.glow},0.1)`); g1.addColorStop(1, "rgba(0,0,0,0)");
          ctx.strokeStyle = g1; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(anchorX, anchorY); ctx.lineTo(targetX, 0); ctx.stroke();

          const g2 = ctx.createLinearGradient(anchorX, anchorY, targetX, 0);
          g2.addColorStop(0, `rgba(${hR.colors.glow},0.95)`); g2.addColorStop(0.35, `rgba(${hR.colors.core},0.5)`); g2.addColorStop(0.8, `rgba(${hR.colors.core},0.12)`); g2.addColorStop(1, "rgba(0,0,0,0)");
          ctx.strokeStyle = g2; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(anchorX, anchorY); ctx.lineTo(targetX, 0); ctx.stroke();

          ctx.globalAlpha = 1; ctx.fillStyle = `rgb(${hR.colors.glow})`;
          ctx.beginPath(); ctx.arc(anchorX, anchorY, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(anchorX, anchorY, 10, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // ─── CENTER ORB ───
      const cHov = s.hoveredSeg === "center", cSel = s.selected === "center", cA = cHov || cSel;
      const oR = 40 * scale, oGR = 90 * scale;

      const aG = ctx.createRadialGradient(cx, cy, 0, cx, cy, oGR);
      aG.addColorStop(0, `rgba(${P.center.glow},${cA ? 0.13 : 0.04})`);
      aG.addColorStop(0.4, `rgba(${P.center.core},${cA ? 0.07 : 0.025})`);
      aG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 1; ctx.fillStyle = aG;
      ctx.beginPath(); ctx.arc(cx, cy, oGR, 0, Math.PI * 2); ctx.fill();

      ctx.globalAlpha = (cA ? 0.14 : 0.04) * (0.6 + 0.4 * Math.sin(s.time * 0.45));
      ctx.strokeStyle = `rgb(${P.center.glow})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, oR + 6 * scale + Math.sin(s.time * 0.8) * 3, 0, Math.PI * 2); ctx.stroke();

      ctx.save();
      const sG = ctx.createRadialGradient(cx - 6, cy - 5, 0, cx, cy, oR);
      sG.addColorStop(0, `rgba(${P.center.glow},${cA ? 0.26 : 0.14})`);
      sG.addColorStop(0.3, `rgba(${P.center.core},${cA ? 0.20 : 0.10})`);
      sG.addColorStop(0.7, "rgba(15,25,50,0.85)"); sG.addColorStop(1, "rgba(8,12,24,0.95)");
      ctx.globalAlpha = 1; ctx.fillStyle = sG;
      ctx.beginPath(); ctx.ellipse(cx, cy, oR, oR * 0.82, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(${P.center.core},${cA ? 0.65 : 0.28})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(cx, cy, oR, oR * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(${P.center.core},${cA ? 0.16 : 0.07})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, oR + 2, (oR + 2) * 0.82, 0, 0, Math.PI * 2); ctx.stroke();

      const rG = ctx.createRadialGradient(cx, cy, oR * 0.75, cx, cy, oR);
      rG.addColorStop(0, "rgba(0,0,0,0)"); rG.addColorStop(0.85, "rgba(0,0,0,0)");
      rG.addColorStop(1, `rgba(${P.center.core},${cA ? 0.5 : 0.22})`);
      ctx.fillStyle = rG; ctx.beginPath(); ctx.ellipse(cx, cy, oR, oR * 0.82, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.beginPath(); ctx.ellipse(cx, cy, oR - 1, (oR - 1) * 0.82, 0, 0, Math.PI * 2); ctx.clip();
      for (let layer = 0; layer < 6; layer++) {
        const lSp = (0.11 + layer * 0.06) * (layer % 2 === 0 ? 1 : -1);
        const lA = s.time * lSp + layer * 1.05;
        const lR = (12 + layer * 5.5) * scale, mX = cx + Math.cos(lA) * lR * 0.5, mY = cy + Math.sin(lA) * lR * 0.35;
        const mR = (14 + layer * 4 + Math.sin(s.time * 0.4 + layer) * 3) * scale;
        const mH = layer % 3 === 0 ? P.center.glow : P.center.core;
        const mO = (cA ? 0.12 : 0.055) * (0.6 + 0.4 * Math.sin(s.time * 0.7 + layer * 0.8));
        const mG = ctx.createRadialGradient(mX, mY, 0, mX, mY, mR);
        mG.addColorStop(0, `rgba(${mH},${mO})`); mG.addColorStop(0.6, `rgba(${mH},${mO * 0.3})`); mG.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = mG;
        ctx.beginPath(); ctx.arc(mX, mY, mR, 0, Math.PI * 2); ctx.fill();
      }
      for (const p of s.centerP) {
        const a = p.angle + s.time * p.orbSp * 0.09;
        const px2 = cx + p.radius * scale * Math.cos(a), py2 = cy + p.radius * scale * Math.sin(a) * 0.82;
        const dx = px2 - cx, dy = (py2 - cy) / 0.82;
        if (Math.sqrt(dx * dx + dy * dy) > oR - 2) continue;
        const sh = 0.4 + 0.6 * Math.sin(s.time * p.shimSp * 0.5 + p.shimPh);
        let op2 = p.baseOp * sh * (cA ? 0.52 : 0.25);
        const ef = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / (oR - 4)); op2 *= ef * ef;
        op2 = Math.min(0.55, op2);
        const t3 = p.colT;
        const pr = Math.round(P.center.core[0] + (P.center.glow[0] - P.center.core[0]) * t3);
        const pg = Math.round(P.center.core[1] + (P.center.glow[1] - P.center.core[1]) * t3);
        const pb = Math.round(P.center.core[2] + (P.center.glow[2] - P.center.core[2]) * t3);
        ctx.globalAlpha = op2; ctx.fillStyle = `rgb(${pr},${pg},${pb})`;
        ctx.beginPath(); ctx.arc(px2, py2, p.size * 0.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      const spG = ctx.createRadialGradient(cx-10, cy-10, 0, cx-6, cy-6, 18);
      spG.addColorStop(0, `rgba(255,255,255,${cA ? 0.09 : 0.04})`); spG.addColorStop(1, "rgba(255,255,255,0)");
      ctx.globalAlpha = 1; ctx.fillStyle = spG;
      ctx.beginPath(); ctx.arc(cx-8, cy-8, 18, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Center text
      const orbFontSize = Math.max(7, Math.min(9, 9 * scale));
      const orbSubFontSize = Math.max(5, Math.min(6, 6 * scale));
      ctx.globalAlpha = cA ? 1 : 0.78;
      ctx.fillStyle = "#ffffff";
      ctx.font = `${cA ? 700 : 600} ${orbFontSize}px 'JetBrains Mono', monospace`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("AI AGENTS", cx, cy - 2 * scale);
      ctx.globalAlpha = cA ? 0.75 : 0.4;
      ctx.fillStyle = P.textMuted;
      ctx.font = `500 ${orbSubFontSize}px 'JetBrains Mono', monospace`;
      ctx.fillText("CLICK TO DEFINE", cx, cy + 10 * scale);
      ctx.globalAlpha = 1; ctx.textBaseline = "alphabetic";

      canvas.style.cursor = s.hoveredSeg ? "pointer" : "default";
      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animRef.current);
  }, [canvasSize, cosT]);

  useEffect(() => { stateRef.current.selected = selected; }, [selected]);

  const detail = selected ? DETAILS[selected] : null;
  const selectedRingId = selected ? RINGS_BASE.find(r => r.segments.some(sg => sg.id === selected))?.id : null;
  const panelOpen = !!selected;
  const compact = canvasSize.w < 500;
  const canvasDrawW = panelOpen && !isBottom ? canvasSize.w - pW : canvasSize.w;

  return (
    <div ref={containerRef} style={{
      width: "100vw", height: "100vh", background: P.bg, position: "fixed",
      top: 0, left: 0, right: 0, bottom: 0,
      display: "flex", flexDirection: "column", overflow: "hidden",
      fontFamily: "'JetBrains Mono', 'Geist Mono', 'SF Mono', monospace",
    }}>
      <div style={{ textAlign: "center", paddingTop: compact ? 6 : 10, zIndex: 2, position: "relative", flexShrink: 0 }}>
        <h1 style={{ color: P.text, fontSize: compact ? 13 : 16, fontWeight: 700, margin: 0, letterSpacing: 2.5, textTransform: "uppercase", lineHeight: 1.3 }}>
          AI Agents · Structural Safety in Depth
          <span style={{ color: "#6a8aaa", fontSize: compact ? 8 : 9, fontWeight: 500, letterSpacing: 2, marginLeft: 10 }}>Feb 2026</span>
        </h1>
      </div>

      <SourceTags selected={selected} onSelect={handleSourceSelect} compact={compact} />
      <LayerLegend hoveredRing={hoveredRing} selectedRing={selectedRingId}
        hoveredSegId={hoveredSegId}
        onHoverRing={handleLegendHover} onLeaveRing={handleLegendLeave} onClickRing={handleLegendClick}
        compact={compact} />

      <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
        <canvas ref={canvasRef}
          style={{
            position: "absolute", left: 0, top: 0,
            width: panelOpen && !isBottom ? `calc(100% - ${pW}px)` : "100%",
            height: panelOpen && isBottom ? `45%` : "100%",
            transition: "width 0.38s cubic-bezier(0.16,1,0.3,1), height 0.38s cubic-bezier(0.16,1,0.3,1)",
            pointerEvents: "none",
          }}
        />

        <div
          onMouseMove={handleMouseMove}
          onClick={handleClick}
          onMouseLeave={handleMouseLeave}
          style={{
            position: "absolute", left: 0, top: 0,
            width: panelOpen && !isBottom ? `calc(100% - ${pW}px)` : "100%",
            height: panelOpen && isBottom ? `45%` : "100%",
            transition: "width 0.38s cubic-bezier(0.16,1,0.3,1), height 0.38s cubic-bezier(0.16,1,0.3,1)",
            zIndex: 1,
          }}
        />

        <SegmentLabels
          hoveredSeg={hoveredSegId}
          selectedSeg={selected && RINGS_BASE.some(r => r.segments.some(s => s.id === selected)) ? selected : null}
          hoveredRing={hoveredRing}
          canvasW={canvasDrawW}
          canvasH={canvasSize.h}
          rotations={rotations}
          panelW={pW}
          isBottom={isBottom}
          scale={currentScale}
        />

        <div style={{ position: "absolute", left: 16, bottom: panelOpen && isBottom ? `calc(55% + 16px)` : 16, zIndex: 15, transition: "bottom 0.35s cubic-bezier(0.16,1,0.3,1)" }}>
          <SophrosyneOrb onClick={handleSophClick} isSelected={selected === "sophrosyne"} />
        </div>

        <div style={{ position: "absolute", right: panelOpen && !isBottom ? pW + 18 : 18, top: 14, zIndex: 15, transition: "right 0.38s cubic-bezier(0.16,1,0.3,1)" }}>
          <ExternalArmada onClick={handleExternalClick} isSelected={selected === "external"} />
        </div>

        <DetailPanel
          detail={detail}
          onClose={() => { setSelected(null); stateRef.current.selected = null; }}
          panelW={pW}
          isBottom={isBottom}
        />
      </div>
    </div>
  );
}
