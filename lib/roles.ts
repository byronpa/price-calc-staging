export function getLocalPart(email?: string | null): string {
  return (email || "").toLowerCase().split("@")[0] || ""
}

// Update these allowlists in one place
export const ADMIN_ALLOWLIST = new Set<string>(["waldon", "kendall", "charles", "loren"]) // CSV/admin-level
export const REPS_MANAGER_ALLOWLIST = new Set<string>(["waldon", "loren", "simon"]) // reps management
export const CFO_ALLOWLIST = new Set<string>(["charles"]) // CFO - model management

export function isAdmin(email?: string | null): boolean {
  const local = getLocalPart(email)
  return ADMIN_ALLOWLIST.has(local)
}

export function isRepsManager(email?: string | null): boolean {
  const local = getLocalPart(email)
  return REPS_MANAGER_ALLOWLIST.has(local)
}

export function isCFO(email?: string | null): boolean {
  const local = getLocalPart(email)
  return CFO_ALLOWLIST.has(local)
}

export type UserRole = "admin" | "reps-manager" | "cfo" | "user"

export function getUserRole(email?: string | null): UserRole {
  if (isAdmin(email)) return "admin"
  if (isRepsManager(email)) return "reps-manager"
  if (isCFO(email)) return "cfo"
  return "user"
}


