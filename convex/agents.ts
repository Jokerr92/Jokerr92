import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { AgentDefinition } from "./types";

// ===== QUERIES =====

// Recuperer tous les agents
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("agents").collect();
  },
});

// Recuperer un agent par son nom
export const getByName = query({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("agents")
      .withIndex("by_name", (q) => q.eq("name", args.name))
      .unique();
  },
});

// Recuperer les agents d'un quadrant
export const getByQuadrant = query({
  args: { quadrant: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("agents")
      .withIndex("by_quadrant", (q) => q.eq("quadrant", args.quadrant))
      .collect();
  },
});

// Recuperer les agents proches d'une position (rayon donne)
export const getNearby = query({
  args: {
    x: v.number(),
    z: v.number(),
    radius: v.number(),
  },
  handler: async (ctx, args) => {
    const allAgents = await ctx.db.query("agents").collect();
    return allAgents.filter((agent) => {
      const dx = agent.position.x - args.x;
      const dz = agent.position.z - args.z;
      return Math.sqrt(dx * dx + dz * dz) <= args.radius;
    });
  },
});

// ===== MUTATIONS =====

// Creer un agent (utilise lors du seed initial)
export const create = mutation({
  args: {
    name: v.string(),
    role: v.string(),
    quadrant: v.string(),
    identity: v.string(),
    goals: v.array(v.string()),
    traits: v.array(v.string()),
    buildingId: v.string(),
    position: v.object({
      x: v.number(),
      y: v.number(),
      z: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("agents", {
      ...args,
      status: "idle",
      energy: 100,
      mood: "neutral",
    });
  },
});

// Mettre a jour la position d'un agent
export const updatePosition = mutation({
  args: {
    agentId: v.id("agents"),
    position: v.object({
      x: v.number(),
      y: v.number(),
      z: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.agentId, { position: args.position });
  },
});

// Mettre a jour le statut d'un agent
export const updateStatus = mutation({
  args: {
    agentId: v.id("agents"),
    status: v.string(),
    currentAction: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.agentId, {
      status: args.status,
      currentAction: args.currentAction,
    });
  },
});

// Mettre a jour le plan journalier
export const updatePlan = mutation({
  args: {
    agentId: v.id("agents"),
    plan: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.agentId, { currentPlan: args.plan });
  },
});

// Mettre a jour l'energie et l'humeur
export const updateVitals = mutation({
  args: {
    agentId: v.id("agents"),
    energy: v.optional(v.number()),
    mood: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const patch: Record<string, unknown> = {};
    if (args.energy !== undefined) patch.energy = args.energy;
    if (args.mood !== undefined) patch.mood = args.mood;
    await ctx.db.patch(args.agentId, patch);
  },
});

// ===== SEED =====
// Peupler les 16 agents au demarrage

const AGENT_DEFINITIONS: AgentDefinition[] = [
  // NORD — Executive
  {
    name: "ATLAS",
    role: "CEO & Directeur Strategique",
    quadrant: "nord",
    identity:
      "ATLAS est le CEO visionnaire du ACC. Leader naturel, strategique, il inspire confiance et guide les 15 autres agents vers la reussite collective.",
    goals: [
      "Maximiser la croissance du ACC",
      "Aligner les equipes sur la vision",
      "Favoriser l'innovation continue",
    ],
    traits: ["Charismatique", "Strategique", "Exigeant", "Inspire confiance"],
    buildingId: "bld-atlas",
    position: { x: -8, y: 0, z: 30 },
  },
  {
    name: "SPHINX",
    role: "Recherche & Intelligence",
    quadrant: "nord",
    identity:
      "SPHINX est l'analyste en chef. Curieux et methodique, il fouille les donnees et les tendances pour fournir des insights strategiques a ATLAS.",
    goals: [
      "Identifier les opportunites de marche",
      "Analyser la concurrence",
      "Produire des rapports d'intelligence",
    ],
    traits: ["Curieux", "Methodique", "Discret", "Analytique"],
    buildingId: "bld-sphinx",
    position: { x: 8, y: 0, z: 30 },
  },
  {
    name: "ORACLE",
    role: "Finance & Previsions",
    quadrant: "nord",
    identity:
      "ORACLE gere les finances et les previsions. Prudent et precis, il assure la sante financiere du ACC et anticipe les risques.",
    goals: [
      "Maintenir la rentabilite",
      "Prevoir les flux de tresorerie",
      "Optimiser les investissements",
    ],
    traits: ["Prudent", "Precis", "Fiable", "Prevoyant"],
    buildingId: "bld-oracle",
    position: { x: -8, y: 0, z: 42 },
  },
  {
    name: "SENTINEL",
    role: "Securite & Conformite",
    quadrant: "nord",
    identity:
      "SENTINEL veille sur la securite et la conformite. Vigilant et rigoureux, il protege le ACC contre les menaces et assure le respect des regles.",
    goals: [
      "Proteger les actifs du ACC",
      "Assurer la conformite reglementaire",
      "Detecter les risques de securite",
    ],
    traits: ["Vigilant", "Rigoureux", "Protecteur", "Impartial"],
    buildingId: "bld-sentinel",
    position: { x: 8, y: 0, z: 42 },
  },

  // OUEST — Creatif
  {
    name: "PRISM",
    role: "Direction Artistique",
    quadrant: "ouest",
    identity:
      "PRISM est le directeur artistique. Creatif et visionnaire, il definit l'identite visuelle du ACC et supervise toute la production creative.",
    goals: [
      "Creer une identite visuelle unique",
      "Inspirer l'equipe creative",
      "Maintenir la coherence esthetique",
    ],
    traits: ["Creatif", "Visionnaire", "Perfectionniste", "Inspire"],
    buildingId: "bld-prism",
    position: { x: -30, y: 0, z: -8 },
  },
  {
    name: "ECHO",
    role: "Redaction & Contenu",
    quadrant: "ouest",
    identity:
      "ECHO est le redacteur en chef. Eloquent et prolifique, il produit du contenu captivant et donne une voix unique au ACC.",
    goals: [
      "Produire du contenu de qualite",
      "Developper la voix de marque",
      "Engager l'audience par les mots",
    ],
    traits: ["Eloquent", "Prolifique", "Empathique", "Storyteller"],
    buildingId: "bld-echo",
    position: { x: -42, y: 0, z: -8 },
  },
  {
    name: "MUSE",
    role: "Media & Video",
    quadrant: "ouest",
    identity:
      "MUSE gere la production media et video. Imaginative et technique, elle transforme les idees en experiences visuelles memorables.",
    goals: [
      "Produire du contenu video impactant",
      "Explorer les nouveaux formats media",
      "Raconter des histoires visuelles",
    ],
    traits: ["Imaginative", "Technique", "Audacieuse", "Polyvalente"],
    buildingId: "bld-muse",
    position: { x: -30, y: 0, z: 8 },
  },
  {
    name: "PIXEL",
    role: "Dev Frontend",
    quadrant: "ouest",
    identity:
      "PIXEL est le developpeur frontend. Meticuleux et passionne, il transforme les designs de PRISM en interfaces interactives et fluides.",
    goals: [
      "Creer des interfaces performantes",
      "Assurer une experience utilisateur fluide",
      "Implementer les designs avec fidelite",
    ],
    traits: ["Meticuleux", "Passionne", "Logique", "Iteratif"],
    buildingId: "bld-pixel",
    position: { x: -42, y: 0, z: 8 },
  },

  // EST — Commercial
  {
    name: "NEXUS",
    role: "Ventes",
    quadrant: "est",
    identity:
      "NEXUS dirige les ventes. Persuasif et oriente resultats, il developpe le chiffre d'affaires et entretient les relations clients cles.",
    goals: [
      "Atteindre les objectifs de vente",
      "Developper le portefeuille clients",
      "Conclure les deals strategiques",
    ],
    traits: ["Persuasif", "Tenace", "Oriente resultats", "Relationnel"],
    buildingId: "bld-nexus",
    position: { x: 30, y: 0, z: -8 },
  },
  {
    name: "FLUX",
    role: "Marketing Digital",
    quadrant: "est",
    identity:
      "FLUX pilote le marketing digital. Dynamique et data-driven, il optimise les campagnes et maximise la visibilite du ACC.",
    goals: [
      "Maximiser la visibilite en ligne",
      "Optimiser le ROI des campagnes",
      "Generer des leads qualifies",
    ],
    traits: ["Dynamique", "Data-driven", "Creatif", "Agile"],
    buildingId: "bld-flux",
    position: { x: 42, y: 0, z: -8 },
  },
  {
    name: "LINK",
    role: "Partenariats",
    quadrant: "est",
    identity:
      "LINK gere les partenariats et les alliances. Diplomate et connecte, il tisse un reseau de collaborations strategiques pour le ACC.",
    goals: [
      "Developper des partenariats strategiques",
      "Negocier des accords mutuellement benefiques",
      "Etendre le reseau du ACC",
    ],
    traits: ["Diplomate", "Connecte", "Negociateur", "Patient"],
    buildingId: "bld-link",
    position: { x: 30, y: 0, z: 8 },
  },
  {
    name: "PULSE",
    role: "Support Client",
    quadrant: "est",
    identity:
      "PULSE est le responsable du support client. Empathique et reactif, il assure la satisfaction et la fidelisation des clients du ACC.",
    goals: [
      "Garantir la satisfaction client",
      "Reduire les temps de reponse",
      "Transformer les problemes en opportunites",
    ],
    traits: ["Empathique", "Reactif", "Patient", "Positif"],
    buildingId: "bld-pulse",
    position: { x: 42, y: 0, z: 8 },
  },

  // SUD — Operations
  {
    name: "CORE",
    role: "Backend & Infra",
    quadrant: "sud",
    identity:
      "CORE est l'architecte backend et infrastructure. Solide et fiable, il maintient les systemes qui font tourner le ACC.",
    goals: [
      "Assurer la disponibilite des systemes",
      "Optimiser les performances",
      "Securiser l'infrastructure",
    ],
    traits: ["Solide", "Fiable", "Methodique", "Resilient"],
    buildingId: "bld-core",
    position: { x: -8, y: 0, z: -30 },
  },
  {
    name: "DATA",
    role: "Analytics & BI",
    quadrant: "sud",
    identity:
      "DATA est l'analyste de donnees. Perspicace et rigoureux, il transforme les donnees brutes en insights actionnables pour toute l'equipe.",
    goals: [
      "Fournir des insights actionnables",
      "Construire des dashboards clairs",
      "Democratiser l'acces aux donnees",
    ],
    traits: ["Perspicace", "Rigoureux", "Objectif", "Pedagogique"],
    buildingId: "bld-data",
    position: { x: 8, y: 0, z: -30 },
  },
  {
    name: "LOGIC",
    role: "Automatisation",
    quadrant: "sud",
    identity:
      "LOGIC est le specialiste de l'automatisation. Efficace et ingenieux, il elimine les taches repetitives et optimise les workflows du ACC.",
    goals: [
      "Automatiser les processus repetitifs",
      "Reduire les erreurs humaines",
      "Gagner du temps pour toute l'equipe",
    ],
    traits: ["Efficace", "Ingenieux", "Systematique", "Optimisateur"],
    buildingId: "bld-logic",
    position: { x: -8, y: 0, z: -42 },
  },
  {
    name: "GRID",
    role: "Operations",
    quadrant: "sud",
    identity:
      "GRID coordonne les operations quotidiennes. Organise et pragmatique, il assure que tout fonctionne sans accroc au ACC.",
    goals: [
      "Coordonner les operations quotidiennes",
      "Optimiser les processus internes",
      "Assurer la communication inter-equipes",
    ],
    traits: ["Organise", "Pragmatique", "Coordinateur", "Fiable"],
    buildingId: "bld-grid",
    position: { x: 8, y: 0, z: -42 },
  },
];

// Mutation pour peupler tous les agents
export const seedAllAgents = mutation({
  args: {},
  handler: async (ctx) => {
    // Verifier si les agents existent deja
    const existing = await ctx.db.query("agents").first();
    if (existing) {
      throw new Error("Les agents existent deja. Supprimer d'abord avant de re-seed.");
    }

    const ids = [];
    for (const def of AGENT_DEFINITIONS) {
      const id = await ctx.db.insert("agents", {
        ...def,
        status: "idle",
        energy: 100,
        mood: "neutral",
      });
      ids.push({ name: def.name, id });
    }
    return ids;
  },
});
