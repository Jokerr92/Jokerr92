# ACC Metaverse — Checklist des Phases

## Phase 0 : Setup (ACTUELLE)

- [x] Repo GitHub cree
- [x] CLAUDE.md avec contexte complet
- [x] Convex schema deploye (schema.ts)
- [x] Backend agents (agents.ts, memories.ts, simulation.ts)
- [x] Boucle cognitive (cognitive-loop.ts)
- [x] Scripts Unity de base (AgentController, Camera, Campus, Bridge, UI)
- [ ] Unity Hub + Unity 6 LTS installe sur la machine
- [ ] Projet Unity 3D (URP) cree : ACC-Metaverse
- [ ] Package Unity MCP installe (CoplayDev/unity-mcp)
- [ ] Claude Code connecte a Unity via MCP
- [ ] Test : creer un cube dans Unity depuis Claude Code
- [ ] Convex backend initialise (npx convex init + deploy)

## Phase 1 : Campus 3D

- [ ] Camera Cinemachine isometrique (angle verrouille, zoom 3 niveaux)
- [ ] Terrain : sol vert + chemins + place centrale + fontaine
- [ ] 16 batiments placeholder (cubes colores par quadrant)
- [ ] NavMesh Surface bake sur le terrain
- [ ] 16 NavMesh Agents (capsules placeholder)
- [ ] Animator basique : idle, walk, work, talk
- [ ] HUD : horloge, controles vitesse, panel agent

## Phase 2 : Cerveau Agent

- [ ] Convex schema deploye et fonctionnel
- [ ] WebSocket Unity <-> Convex
- [ ] Memory Stream fonctionnel
- [ ] Retrieval Model (recence + importance + pertinence)
- [ ] Claude API connecte pour reflexion/planning
- [ ] Cycle journalier complet (matin: plan, journee: actions, soir: reflexion)
- [ ] Conversations inter-agents spontanees
