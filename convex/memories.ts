import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { RetrievalScore } from "./types";

// ===== QUERIES =====

// Recuperer les memoires recentes d'un agent
export const getRecent = query({
  args: {
    agentId: v.id("agents"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;
    return await ctx.db
      .query("memories")
      .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
      .order("desc")
      .take(limit);
  },
});

// Recuperer les memoires par type
export const getByType = query({
  args: {
    agentId: v.id("agents"),
    type: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;
    return await ctx.db
      .query("memories")
      .withIndex("by_agent_type", (q) =>
        q.eq("agentId", args.agentId).eq("type", args.type)
      )
      .order("desc")
      .take(limit);
  },
});

// Compter les memoires d'un agent (pour savoir quand declencher la reflexion)
export const count = query({
  args: { agentId: v.id("agents") },
  handler: async (ctx, args) => {
    const memories = await ctx.db
      .query("memories")
      .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
      .collect();
    return memories.length;
  },
});

// Retrieval Model : recuperer les memoires les plus pertinentes
// Score = recence × importance × pertinence
// (Pour l'instant sans embedding, pertinence = recherche par mots-cles)
export const retrieve = query({
  args: {
    agentId: v.id("agents"),
    queryText: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 10;
    const now = Date.now();

    // Recuperer toutes les memoires de l'agent
    const memories = await ctx.db
      .query("memories")
      .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
      .collect();

    // Calculer le score de retrieval pour chaque memoire
    const scored = memories.map((memory) => {
      // Recence : decroissance exponentielle (demi-vie = 1 heure de jeu)
      const ageMs = now - memory.createdAt;
      const ageHours = ageMs / (1000 * 60 * 60);
      const recency = Math.pow(0.5, ageHours);

      // Importance : normalise 1-10 -> 0-1
      const importance = memory.importance / 10;

      // Pertinence : recherche simple par mots-cles (sera remplace par embeddings)
      const queryWords = args.queryText.toLowerCase().split(/\s+/);
      const contentWords = memory.content.toLowerCase();
      const matchCount = queryWords.filter((w) =>
        contentWords.includes(w)
      ).length;
      const relevance = queryWords.length > 0
        ? matchCount / queryWords.length
        : 0;

      const score: RetrievalScore = {
        recency,
        importance,
        relevance,
        total: recency * importance * relevance,
      };

      return { memory, score };
    });

    // Trier par score total et retourner les top N
    scored.sort((a, b) => b.score.total - a.score.total);
    return scored.slice(0, limit);
  },
});

// ===== MUTATIONS =====

// Ajouter une observation
export const addObservation = mutation({
  args: {
    agentId: v.id("agents"),
    content: v.string(),
    importance: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("memories", {
      agentId: args.agentId,
      type: "observation",
      content: args.content,
      importance: Math.min(10, Math.max(1, args.importance)),
      createdAt: Date.now(),
    });
  },
});

// Ajouter une reflexion (synthese de memoires)
export const addReflexion = mutation({
  args: {
    agentId: v.id("agents"),
    content: v.string(),
    importance: v.number(),
    relatedMemories: v.array(v.id("memories")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("memories", {
      agentId: args.agentId,
      type: "reflexion",
      content: args.content,
      importance: Math.min(10, Math.max(1, args.importance)),
      relatedMemories: args.relatedMemories,
      createdAt: Date.now(),
    });
  },
});

// Ajouter un souvenir de conversation
export const addConversationMemory = mutation({
  args: {
    agentId: v.id("agents"),
    content: v.string(),
    importance: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("memories", {
      agentId: args.agentId,
      type: "conversation",
      content: args.content,
      importance: Math.min(10, Math.max(1, args.importance)),
      createdAt: Date.now(),
    });
  },
});

// Ajouter un plan
export const addPlan = mutation({
  args: {
    agentId: v.id("agents"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("memories", {
      agentId: args.agentId,
      type: "plan",
      content: args.content,
      importance: 5,
      createdAt: Date.now(),
    });
  },
});
