# ACC METAVERSE — Contexte Projet

## Vision
Metaverse personnel avec 16 agents IA autonomes dans un campus 3D isometrique style Two Point Hospital.
Chaque agent a son batiment, sa memoire, son role et ses taches.
Les agents pensent, planifient et parlent entre eux via Claude API.

## Architecture
```
Utilisateur (francais) -> Claude Code (Opus 4.6) -> Unity MCP -> Unity 6 LTS (monde 3D)
                                                  -> Convex (cerveau agents + Claude API)
```

## Regles Absolues
- L'utilisateur n'a PAS de competences en programmation — tout est fait par Claude Code
- Parler en francais simple, expliquer chaque etape
- Utiliser Unity MCP pour toute manipulation scene/objets/composants
- Ecrire le code C# complet, jamais demander a l'utilisateur de completer
- Privilegier les solutions Unity natives (NavMesh, Animator, Cinemachine)
- Tester chaque changement avant de passer au suivant

## Stack Technique
- **Unity 6 LTS** avec URP (Universal Render Pipeline)
- **Convex** pour le backend (schema, memoire, simulation)
- **Claude API** pour la reflexion et le planning des agents
- **Unity MCP** (CoplayDev/unity-mcp) pour piloter Unity depuis Claude Code

## Campus — 4 Quadrants (16 agents)

### Nord — Executive (bleu #1565c0)
- ATLAS : CEO (position: -8, 0, 30)
- SPHINX : Recherche (position: 8, 0, 30)
- ORACLE : Finance (position: -8, 0, 42)
- SENTINEL : Securite (position: 8, 0, 42)

### Ouest — Creatif (rouge #c62828)
- PRISM : Direction Artistique (position: -30, 0, -8)
- ECHO : Redaction (position: -42, 0, -8)
- MUSE : Media & Video (position: -30, 0, 8)
- PIXEL : Dev Frontend (position: -42, 0, 8)

### Est — Commercial (vert #2e7d32)
- NEXUS : Ventes (position: 30, 0, -8)
- FLUX : Marketing (position: 42, 0, -8)
- LINK : Partenariats (position: 30, 0, 8)
- PULSE : Support Client (position: 42, 0, 8)

### Sud — Operations (orange #ef6c00)
- CORE : Backend & Infra (position: -8, 0, -30)
- DATA : Analytics (position: 8, 0, -30)
- LOGIC : Automatisation (position: -8, 0, -42)
- GRID : Operations (position: 8, 0, -42)

## Phases
- **Phase 0** : Setup (Unity + MCP + Convex connectes) ← ACTUELLE
- **Phase 1** : Campus 3D (camera, terrain, batiments, NavMesh, agents)
- **Phase 2** : Cerveau Agent (memoire, reflexion, planning, conversations)

## Repos Reference
- Unity MCP : CoplayDev/unity-mcp
- Generative Agents : joonspk-research/generative_agents
- AI Town : a16z-infra/ai-town
- Convex Agent : get-convex/agent
