import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";

// ===== BOUCLE COGNITIVE =====
// Inspire de Generative Agents (Stanford) :
// Percevoir -> Recuperer memoires -> Planifier -> Agir -> Reflechir

// Generer le plan journalier d'un agent via Claude API
export const generateDailyPlan = action({
  args: { agentId: v.id("agents") },
  handler: async (ctx, args) => {
    // Recuperer les infos de l'agent
    const agent = await ctx.runQuery(api.agents.list);
    const thisAgent = agent.find((a) => a._id === args.agentId);
    if (!thisAgent) throw new Error("Agent introuvable.");

    // Recuperer les memoires recentes
    const recentMemories = await ctx.runQuery(api.memories.getRecent, {
      agentId: args.agentId,
      limit: 20,
    });

    // Recuperer les reflexions recentes
    const reflexions = await ctx.runQuery(api.memories.getByType, {
      agentId: args.agentId,
      type: "reflexion",
      limit: 5,
    });

    // Recuperer l'etat du monde
    const world = await ctx.runQuery(api.simulation.getWorld);

    // Construire le prompt pour Claude API
    const prompt = buildPlanningPrompt(thisAgent, recentMemories, reflexions, world);

    // Appeler Claude API
    const plan = await callClaudeAPI(prompt);

    // Sauvegarder le plan
    const planSteps = parsePlan(plan);
    await ctx.runMutation(api.agents.updatePlan, {
      agentId: args.agentId,
      plan: planSteps,
    });

    // Enregistrer comme memoire
    await ctx.runMutation(api.memories.addPlan, {
      agentId: args.agentId,
      content: `Plan du jour ${world?.dayNumber ?? 1}: ${planSteps.join("; ")}`,
    });

    return planSteps;
  },
});

// Declencher une reflexion (synthese des dernieres observations)
export const reflect = action({
  args: { agentId: v.id("agents") },
  handler: async (ctx, args) => {
    const agent = await ctx.runQuery(api.agents.list);
    const thisAgent = agent.find((a) => a._id === args.agentId);
    if (!thisAgent) throw new Error("Agent introuvable.");

    // Recuperer les 100 dernieres observations
    const observations = await ctx.runQuery(api.memories.getRecent, {
      agentId: args.agentId,
      limit: 100,
    });

    if (observations.length < 10) {
      return null; // Pas assez d'observations pour reflechir
    }

    // Construire le prompt de reflexion
    const prompt = buildReflexionPrompt(thisAgent, observations);

    // Appeler Claude API
    const reflexionText = await callClaudeAPI(prompt);

    // Sauvegarder la reflexion
    const memoryIds = observations.slice(0, 20).map((o) => o._id);
    await ctx.runMutation(api.memories.addReflexion, {
      agentId: args.agentId,
      content: reflexionText,
      importance: 8,
      relatedMemories: memoryIds,
    });

    return reflexionText;
  },
});

// Generer un dialogue dans une conversation
export const generateDialogue = action({
  args: {
    conversationId: v.id("conversations"),
    speakerId: v.id("agents"),
    context: v.string(),
  },
  handler: async (ctx, args) => {
    const agents = await ctx.runQuery(api.agents.list);
    const speaker = agents.find((a) => a._id === args.speakerId);
    if (!speaker) throw new Error("Agent introuvable.");

    // Recuperer les messages precedents de la conversation
    const messages = await ctx.runQuery(api.simulation.getMessages, {
      conversationId: args.conversationId,
    });

    // Recuperer les memoires pertinentes du speaker
    const relevantMemories = await ctx.runQuery(api.memories.retrieve, {
      agentId: args.speakerId,
      queryText: args.context,
      limit: 5,
    });

    // Construire le prompt de dialogue
    const prompt = buildDialoguePrompt(
      speaker,
      messages,
      relevantMemories,
      args.context
    );

    // Appeler Claude API
    const dialogue = await callClaudeAPI(prompt);

    // Sauvegarder le message
    await ctx.runMutation(api.simulation.addMessage, {
      conversationId: args.conversationId,
      agentId: args.speakerId,
      content: dialogue,
    });

    return dialogue;
  },
});

// ===== HELPERS INTERNES =====

// Construire le prompt de planning
function buildPlanningPrompt(
  agent: Record<string, unknown>,
  memories: Array<Record<string, unknown>>,
  reflexions: Array<Record<string, unknown>>,
  world: Record<string, unknown> | null
): string {
  const memoryText = memories
    .map((m) => `- ${m.content}`)
    .join("\n");

  const reflexionText = reflexions
    .map((r) => `- ${r.content}`)
    .join("\n");

  return `Tu es ${agent.name}, ${agent.role} au ACC Metaverse.

Identite: ${agent.identity}
Objectifs: ${(agent.goals as string[]).join(", ")}
Traits: ${(agent.traits as string[]).join(", ")}
Humeur actuelle: ${agent.mood}
Energie: ${agent.energy}/100

Jour: ${world?.dayNumber ?? 1}
Heure: ${world?.gameTime ?? 8}h

Souvenirs recents:
${memoryText || "Aucun souvenir."}

Reflexions recentes:
${reflexionText || "Aucune reflexion."}

Genere ton plan pour la journee. Liste 5-8 activites avec les horaires approximatifs.
Format: une activite par ligne, commence par l'heure. Exemple:
8h - Revue des emails et briefing matinal
9h - Reunion strategie avec SPHINX
...

Reponds UNIQUEMENT avec le plan, sans commentaire.`;
}

// Construire le prompt de reflexion
function buildReflexionPrompt(
  agent: Record<string, unknown>,
  observations: Array<Record<string, unknown>>
): string {
  const obsText = observations
    .map((o) => `- ${o.content}`)
    .join("\n");

  return `Tu es ${agent.name}, ${agent.role} au ACC Metaverse.

Voici tes observations recentes:
${obsText}

A partir de ces observations, quelles conclusions ou insights peux-tu tirer?
Identifie 2-3 insights importants sous forme de phrases declaratives.
Reponds UNIQUEMENT avec les insights, un par ligne.`;
}

// Construire le prompt de dialogue
function buildDialoguePrompt(
  speaker: Record<string, unknown>,
  messages: Array<Record<string, unknown>>,
  memories: Array<{ memory: Record<string, unknown>; score: unknown }>,
  context: string
): string {
  const historyText = messages
    .map((m) => `${m.agentId}: ${m.content}`)
    .join("\n");

  const memoryText = memories
    .map((m) => `- ${m.memory.content}`)
    .join("\n");

  return `Tu es ${speaker.name}, ${speaker.role} au ACC Metaverse.

Identite: ${speaker.identity}
Traits: ${(speaker.traits as string[]).join(", ")}
Humeur: ${speaker.mood}

Contexte de la conversation: ${context}

Historique de la conversation:
${historyText || "(debut de la conversation)"}

Tes souvenirs pertinents:
${memoryText || "Aucun souvenir pertinent."}

Reponds en UNE phrase naturelle, en restant dans le personnage.
Pas de guillemets, pas de prefixe avec ton nom.`;
}

// Appeler Claude API (placeholder — sera configure avec la vraie cle API)
async function callClaudeAPI(prompt: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    // Mode simulation sans API key
    return "[Simulation] Reponse placeholder — configurez ANTHROPIC_API_KEY dans Convex.";
  }

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Claude API error: ${response.status}`);
  }

  const data = await response.json();
  return data.content[0].text;
}

// Parser le plan en liste d'etapes
function parsePlan(planText: string): string[] {
  return planText
    .split("\n")
    .map((line: string) => line.trim())
    .filter((line: string) => line.length > 0);
}
