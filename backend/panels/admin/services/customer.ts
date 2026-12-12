import * as query from "../queries/customer";
import type { CustomerFilters } from "../queries/customer";

const allowed = {
  status: ["all", "active", "blocked"],
  orders: ["all", "with", "without"],
  spent: ["all", "0-500", "500-2000", "2000+"],
  joined: ["all", "7", "30", "90"],
  sort: ["newest", "oldest", "spent_desc", "spent_asc", "orders_desc", "name_asc", "name_desc"],
  newsletter: ["all", "yes", "no"],
  activity: ["all", "recent30", "recent90", "inactive90"],
};

function parseFilters(raw: Record<string, unknown>, exportMode = false): CustomerFilters {
  const q = String(raw.q ?? "").trim();
  if (q.length > 200) throw new Error("Search is too long");

  function select<K extends keyof typeof allowed>(key: K): CustomerFilters[K] {
    const value = String(raw[key] ?? (key === "sort" ? "newest" : "all"));
    if (!allowed[key].includes(value)) throw new Error(`Invalid ${key} filter`);
    return value as CustomerFilters[K];
  }

  const page = exportMode ? 1 : Number(raw.page ?? 1);
  const limit = exportMode ? 5000 : Number(raw.limit ?? 20);
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    (!exportMode && limit > 100)
  ) {
    throw new Error("Invalid pagination");
  }

  return {
    q,
    status: select("status"),
    orders: select("orders"),
    spent: select("spent"),
    joined: select("joined"),
    sort: select("sort"),
    newsletter: select("newsletter"),
    activity: select("activity"),
    page,
    limit,
  };
}

export async function listCustomers(raw: Record<string, unknown>) {
  return query.listCustomers(parseFilters(raw));
}

function csvCell(value: unknown): string {
  let text = String(value ?? "");
  // Prevent spreadsheet formula injection when an administrator opens the CSV.
  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function exportCustomersCsv(raw: Record<string, unknown>) {
  const result = await query.listCustomers(parseFilters(raw, true));
  const header = ["ID", "Name", "Email", "Phone", "Registered", "Orders", "Total spent (PLN)", "Status", "Newsletter"];
  const rows = result.data.map((customer) => [
    customer.id,
    customer.name,
    customer.email,
    customer.phone,
    customer.created_at ? new Date(customer.created_at).toISOString().slice(0, 10) : "",
    customer.orders_count,
    customer.total_spent.toFixed(2),
    customer.is_blocked ? "BLOCKED" : "ACTIVE",
    customer.newsletter_consent ? "YES" : "NO",
  ]);
  const csv = "\uFEFF" + [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  return { csv, exported: rows.length, truncated: result.total > rows.length };
}

export async function getCustomer(rawId: unknown) {
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("Invalid customer ID");
  const customer = await query.getCustomer(id);
  if (!customer) throw new Error("Customer not found");
  return customer;
}

export async function changeCustomerBlocked(rawId: unknown, body: unknown, adminId: number) {
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("Invalid customer ID");
  if (!Number.isSafeInteger(adminId) || adminId < 1) throw new Error("Admin authentication required");
  if (!body || typeof body !== "object" || !("blocked" in body) || typeof body.blocked !== "boolean") {
    throw new Error("Blocked must be a boolean");
  }

  const blocked = body.blocked;
  const rawReason = "reason" in body ? body.reason : null;
  if (rawReason !== null && rawReason !== undefined && typeof rawReason !== "string") {
    throw new Error("Invalid block reason");
  }
  const reason = typeof rawReason === "string" ? rawReason.trim() : null;
  if (blocked && (!reason || reason.length < 5 || reason.length > 500)) {
    throw new Error("A reason between 5 and 500 characters is required");
  }

  await query.changeCustomerBlocked(id, blocked, blocked ? reason : null, adminId);
  return getCustomer(id);
}
