/**
 * Tour operators shown on the page. Logos live in /public/operators/<id>.webp.
 * Plain module (no "use client"), so server and client components can both
 * read it.
 */
export const OPERATORS = [
  { id: "newblue", name: "Newblue" },
  { id: "nortravel", name: "Nortravel" },
  { id: "solferias", name: "Solférias" },
  { id: "soltropico", name: "Soltrópico" },
  { id: "viajartours", name: "Viajar Tours" },
  { id: "soltour", name: "Soltour" },
  { id: "travelplan", name: "Travelplan" },
  { id: "tui", name: "TUI" },
  { id: "tour10", name: "Tour10" },
  { id: "insurebroker", name: "In Sure Broker" },
  { id: "world2meet", name: "World2Meet" },
  { id: "kannak", name: "Kannak" },
] as const;

export type OperatorId = (typeof OPERATORS)[number]["id"];

export const OP_BY_ID = Object.fromEntries(OPERATORS.map((op) => [op.id, op])) as Record<
  OperatorId,
  (typeof OPERATORS)[number]
>;
