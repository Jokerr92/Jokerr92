import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ===== AGENTS =====
  // Chaque agent a une identite, une position, un etat et un plan
  agents: defineTable({
    name: v.string(), // ex: "ATLAS"
    role: v.string(), // ex: "CEO & Directeur Strategique"
    quadrant: v.string(), // "nord", "ouest", "est", "sud"
    identity: v.string(), // Description complete pour le LLM
    goals: v.array(v.string()), // 3-4 objectifs
    traits: v.array(v.string()), // 4 traits de personnalite
    buildingId: v.string(), // ex: "bld-atlas"
    position: v.object({
      x: v.number(),
      y: v.number(),
      z: v.number(),
    }),
    status: v.string(), // "idle", "walking", "working", "talking", "thinking"
    currentAction: v.optional(v.string()), // Description de l'action en cours
    currentPlan: v.optional(v.array(v.string())), // Plan journalier
    energy: v.number(), // 0-100
    mood: v.string(), // "happy", "neutral", "stressed", "focused", "tired"
  })
    .index("by_name", ["name"])
    .index("by_quadrant", ["quadrant"])
    .index("by_status", ["status"]),

  // ===== MEMORIES =====
  // Memory Stream inspire de Generative Agents (Stanford)
  memories: defineTable({
    agentId: v.id("agents"),
    type: v.string(), // "observation", "reflexion", "plan", "conversation"
    content: v.string(), // Le contenu de la memoire
    importance: v.number(), // Score 1-10
    embedding: v.optional(v.array(v.float64())), // Pour recherche semantique future
    relatedMemories: v.optional(v.array(v.id("memories"))), // Liens vers d'autres memoires
    createdAt: v.number(), // Timestamp
  })
    .index("by_agent", ["agentId"])
    .index("by_agent_type", ["agentId", "type"])
    .index("by_importance", ["importance"])
    .index("by_created", ["createdAt"]),

  // ===== RELATIONS =====
  // Relations entre agents (amitie, collaboration, tension...)
  relations: defineTable({
    agentA: v.id("agents"),
    agentB: v.id("agents"),
    type: v.string(), // "collegue", "ami", "mentor", "rival"
    strength: v.number(), // 0-100
    lastInteraction: v.number(), // Timestamp
    notes: v.optional(v.string()), // Contexte de la relation
  })
    .index("by_agentA", ["agentA"])
    .index("by_agentB", ["agentB"])
    .index("by_pair", ["agentA", "agentB"]),

  // ===== CONVERSATIONS =====
  // Une conversation entre 2+ agents
  conversations: defineTable({
    participants: v.array(v.id("agents")),
    topic: v.optional(v.string()),
    status: v.string(), // "active", "ended"
    startedAt: v.number(),
    endedAt: v.optional(v.number()),
    location: v.object({
      x: v.number(),
      y: v.number(),
      z: v.number(),
    }),
  })
    .index("by_status", ["status"])
    .index("by_started", ["startedAt"]),

  // ===== MESSAGES =====
  // Messages individuels dans une conversation
  messages: defineTable({
    conversationId: v.id("conversations"),
    agentId: v.id("agents"),
    content: v.string(),
    timestamp: v.number(),
  })
    .index("by_conversation", ["conversationId"])
    .index("by_agent", ["agentId"]),

  // ===== WORLD =====
  // Etat global du monde (horloge, meteo, events)
  world: defineTable({
    gameTime: v.number(), // Heure dans le jeu (0-24)
    dayNumber: v.number(), // Jour actuel
    speed: v.number(), // Multiplicateur vitesse (1, 2, 5, 10)
    isPaused: v.boolean(),
    weather: v.string(), // "sunny", "cloudy", "rainy"
    activeEvent: v.optional(v.string()), // Event special en cours
  }),

  // ===== TASKS =====
  // Taches assignees aux agents
  tasks: defineTable({
    agentId: v.id("agents"),
    title: v.string(),
    description: v.string(),
    priority: v.string(), // "low", "medium", "high", "urgent"
    status: v.string(), // "pending", "in_progress", "completed", "cancelled"
    deadline: v.optional(v.number()),
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
    result: v.optional(v.string()),
  })
    .index("by_agent", ["agentId"])
    .index("by_status", ["status"])
    .index("by_agent_status", ["agentId", "status"])
    .index("by_priority", ["priority"]),
});
