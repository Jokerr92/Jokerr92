# ACC METAVERSE

Metaverse personnel avec 16 agents IA autonomes dans un campus 3D isometrique.

## Concept

Un campus virtuel style **Two Point Hospital** ou 16 agents IA vivent, travaillent et collaborent de facon autonome. Chaque agent a son propre batiment, sa memoire, ses objectifs et sa personnalite. Ils pensent, planifient et conversent entre eux grace a **Claude API**.

## Architecture

| Couche | Technologie | Role |
|--------|-------------|------|
| Monde 3D | Unity 6 LTS (URP) | Rendu isometrique, navigation, animations |
| Pilotage IA | Unity MCP | Pont entre Claude Code et Unity |
| Cerveau agents | Convex | Memoire, reflexion, planning, conversations |
| Intelligence | Claude API | Raisonnement et prise de decision des agents |

## Campus — 4 Quadrants

```
                    NORD (Executive)
              ORACLE            SENTINEL
              ATLAS             SPHINX

OUEST                  [PLACE               EST
(Creatif)             CENTRALE]         (Commercial)
ECHO    PRISM        [FONTAINE]       NEXUS    FLUX
PIXEL   MUSE                         LINK     PULSE

                    SUD (Operations)
              LOGIC             GRID
              CORE              DATA
```

## Les 16 Agents

| Agent | Role | Quadrant |
|-------|------|----------|
| ATLAS | CEO & Directeur Strategique | Nord |
| SPHINX | Recherche & Intelligence | Nord |
| ORACLE | Finance & Previsions | Nord |
| SENTINEL | Securite & Conformite | Nord |
| PRISM | Direction Artistique | Ouest |
| ECHO | Redaction & Contenu | Ouest |
| MUSE | Media & Video | Ouest |
| PIXEL | Dev Frontend | Ouest |
| NEXUS | Ventes | Est |
| FLUX | Marketing Digital | Est |
| LINK | Partenariats | Est |
| PULSE | Support Client | Est |
| CORE | Backend & Infra | Sud |
| DATA | Analytics & BI | Sud |
| LOGIC | Automatisation | Sud |
| GRID | Operations | Sud |

## Stack

- **Unity 6 LTS** — URP, Cinemachine, AI Navigation 2.0
- **Convex** — Backend temps reel, memoire agentique
- **Claude API** — Raisonnement, reflexion, planning
- **Unity MCP** — Pilotage Unity depuis Claude Code

## Statut

- [x] Phase 0 : Setup projet
- [ ] Phase 1 : Campus 3D
- [ ] Phase 2 : Cerveau Agent

---

*Projet construit entierement en vibe coding avec Claude Code.*
