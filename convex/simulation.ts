import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";

// ===== WORLD STATE =====

// Recuperer l'etat du monde
export const getWorld = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("world").first();
  },
});

// Initialiser le monde (une seule fois)
export const initWorld = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("world").first();
    if (existing) {
      throw new Error("Le monde existe deja.");
    }
    return await ctx.db.insert("world", {
      gameTime: 8.0, // Debut a 8h du matin
      dayNumber: 1,
      speed: 1,
      isPaused: false,
      weather: "sunny",
    });
  },
});

// Mettre a jour l'horloge du jeu
export const tick = internalMutation({
  args: {},
  handler: async (ctx) => {
    const world = await ctx.db.query("world").first();
    if (!world || world.isPaused) return;

    // Chaque tick = 2 secondes reelles = 2 minutes in-game (a speed 1)
    const timeIncrement = (2 / 60) * world.speed; // en heures
    let newTime = world.gameTime + timeIncrement;
    let newDay = world.dayNumber;

    // Passage au jour suivant a minuit
    if (newTime >= 24) {
      newTime -= 24;
      newDay += 1;
    }

    await ctx.db.patch(world._id, {
      gameTime: newTime,
      dayNumber: newDay,
    });

    return { gameTime: newTime, dayNumber: newDay };
  },
});

// Pause/resume
export const togglePause = mutation({
  args: {},
  handler: async (ctx) => {
    const world = await ctx.db.query("world").first();
    if (!world) throw new Error("Monde non initialise.");
    await ctx.db.patch(world._id, { isPaused: !world.isPaused });
    return !world.isPaused;
  },
});

// Changer la vitesse
export const setSpeed = mutation({
  args: { speed: v.number() },
  handler: async (ctx, args) => {
    if (![1, 2, 5, 10].includes(args.speed)) {
      throw new Error("Vitesse invalide. Utiliser 1, 2, 5 ou 10.");
    }
    const world = await ctx.db.query("world").first();
    if (!world) throw new Error("Monde non initialise.");
    await ctx.db.patch(world._id, { speed: args.speed });
  },
});

// Changer la meteo
export const setWeather = mutation({
  args: { weather: v.string() },
  handler: async (ctx, args) => {
    const world = await ctx.db.query("world").first();
    if (!world) throw new Error("Monde non initialise.");
    await ctx.db.patch(world._id, { weather: args.weather });
  },
});

// ===== CONVERSATIONS =====

// Demarrer une conversation entre agents proches
export const startConversation = mutation({
  args: {
    participants: v.array(v.id("agents")),
    topic: v.optional(v.string()),
    location: v.object({
      x: v.number(),
      y: v.number(),
      z: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    // Mettre les participants en mode "talking"
    for (const agentId of args.participants) {
      await ctx.db.patch(agentId, {
        status: "talking",
        currentAction: `En conversation${args.topic ? ` sur : ${args.topic}` : ""}`,
      });
    }

    return await ctx.db.insert("conversations", {
      participants: args.participants,
      topic: args.topic,
      status: "active",
      startedAt: Date.now(),
      location: args.location,
    });
  },
});

// Ajouter un message a une conversation
export const addMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    agentId: v.id("agents"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      agentId: args.agentId,
      content: args.content,
      timestamp: Date.now(),
    });
  },
});

// Terminer une conversation
export const endConversation = mutation({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const convo = await ctx.db.get(args.conversationId);
    if (!convo) throw new Error("Conversation introuvable.");

    // Remettre les participants en idle
    for (const agentId of convo.participants) {
      await ctx.db.patch(agentId, {
        status: "idle",
        currentAction: undefined,
      });
    }

    await ctx.db.patch(args.conversationId, {
      status: "ended",
      endedAt: Date.now(),
    });
  },
});

// Recuperer les messages d'une conversation
export const getMessages = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .collect();
  },
});

// Recuperer les conversations actives
export const getActiveConversations = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("conversations")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();
  },
});

// ===== TASKS =====

// Creer une tache
export const createTask = mutation({
  args: {
    agentId: v.id("agents"),
    title: v.string(),
    description: v.string(),
    priority: v.string(),
    deadline: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("tasks", {
      agentId: args.agentId,
      title: args.title,
      description: args.description,
      priority: args.priority,
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

// Recuperer les taches d'un agent
export const getAgentTasks = query({
  args: {
    agentId: v.id("agents"),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.status) {
      return await ctx.db
        .query("tasks")
        .withIndex("by_agent_status", (q) =>
          q.eq("agentId", args.agentId).eq("status", args.status!)
        )
        .collect();
    }
    return await ctx.db
      .query("tasks")
      .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
      .collect();
  },
});

// Mettre a jour le statut d'une tache
export const updateTaskStatus = mutation({
  args: {
    taskId: v.id("tasks"),
    status: v.string(),
    result: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const patch: Record<string, unknown> = { status: args.status };
    if (args.status === "completed") {
      patch.completedAt = Date.now();
    }
    if (args.result) {
      patch.result = args.result;
    }
    await ctx.db.patch(args.taskId, patch);
  },
});
