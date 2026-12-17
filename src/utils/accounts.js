// Hak akses pengelolaan akun
export function can(actor, action, target) {
  if (!actor || actor.role !== "admin") return false;

  if (action === "create") return true;
  if (!target) return false;

  if (target.role === "admin") {
    return target.id === actor.id && action === "update";
  }

  return (
    target.role === "officer" &&
    ["read", "update", "delete"].includes(action)
  );
}
