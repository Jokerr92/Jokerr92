// Types partages pour le projet ACC Metaverse

export type AgentName =
  | "ATLAS" | "SPHINX" | "ORACLE" | "SENTINEL"
  | "PRISM" | "ECHO" | "MUSE" | "PIXEL"
  | "NEXUS" | "FLUX" | "LINK" | "PULSE"
  | "CORE" | "DATA" | "LOGIC" | "GRID";

export type Quadrant = "nord" | "ouest" | "est" | "sud";

export type AgentStatus = "idle" | "walking" | "working" | "talking" | "thinking";

export type Mood = "happy" | "neutral" | "stressed" | "focused" | "tired";

export type MemoryType = "observation" | "reflexion" | "plan" | "conversation";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";

export type Weather = "sunny" | "cloudy" | "rainy";

export interface Position {
  x: number;
  y: number;
  z: number;
}

// Definition complete d'un agent pour le seed initial
export interface AgentDefinition {
  name: AgentName;
  role: string;
  quadrant: Quadrant;
  identity: string;
  goals: string[];
  traits: string[];
  buildingId: string;
  position: Position;
}

// Score de retrieval pour le Memory Stream
export interface RetrievalScore {
  recency: number;      // 0-1, decroissance exponentielle
  importance: number;   // 0-1, normalise depuis le score 1-10
  relevance: number;    // 0-1, similarite avec la requete
  total: number;        // Produit des trois scores
}
