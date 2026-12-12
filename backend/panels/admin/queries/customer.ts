import { prisma as db } from "../../../db";

export type CustomerFilters = {
  q: string;
  status: "all" | "active" | "blocked";
  orders: "all" | "with" | "without";
  spent: "all" | "0-500" | "500-2000" | "2000+";
  joined: "all" | "7" | "30" | "90";
  sort: "newest" | "oldest" | "spent_desc" | "spent_asc" | "orders_desc" | "name_asc" | "name_desc";
  newsletter: "all" | "yes" | "no";
  activity: "all" | "recent30" | "recent90" | "inactive90";
  page: number;
  limit: number;
};

type CustomerRow = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  created_at: Date | null;
  newsletter_consent: boolean;
  is_blocked: boolean;
  blocked_at: Date | null;
  orders_count: number;
  total_spent: unknown;
  last_order_at: Date | null;
};

const statsSql = `
WITH purchase_stats AS (
    SELECT
        o.user_id,
        COUNT(*)::int AS orders_count,
        COALESCE(SUM(CASE WHEN o.status = 'delivered' THEN o.total ELSE 0 END), 0) AS total_spent,
        MAX(o.created_at) AS last_order_at
    FROM orders o
    WHERE o.user_id IS NOT NULL
    GROUP BY o.user_id
)
`;

const fromSql = "FROM users u LEFT JOIN purchase_stats ps ON ps.user_id = u.id";

const sorts: Record<CustomerFilters["sort"], string> = {
  newest: "u.created_at DESC NULLS LAST, u.id DESC",
  oldest: "u.created_at ASC NULLS LAST, u.id ASC",
  spent_desc: "COALESCE(ps.total_spent, 0) DESC, u.id DESC",
  spent_asc: "COALESCE(ps.total_spent, 0) ASC, u.id DESC",
  orders_desc: "COALESCE(ps.orders_count, 0) DESC, u.id DESC",
  name_asc: "u.name ASC, u.id ASC",
  name_desc: "u.name DESC, u.id DESC",
};

function getConditions(filters: CustomerFilters) {
  const params: unknown[] = [];
  const param = (value: unknown) => {
    params.push(value);
    return `$${params.length}`;
  };

  const where: string[] = ["u.role IS DISTINCT FROM 'admin'"];

  if (filters.q) {
    const lookup = param(`%${filters.q}%`);
    const id = Number(filters.q.replace(/^#/, ""));
    const idFilter = Number.isSafeInteger(id) && id > 0 ? ` OR u.id = ${param(id)}` : "";
    where.push(`(u.name ILIKE ${lookup} OR u.email ILIKE ${lookup} OR u.phone ILIKE ${lookup}${idFilter})`);
  }
  if (filters.status === "active") where.push("u.is_blocked = false");
  if (filters.status === "blocked") where.push("u.is_blocked = true");
  if (filters.orders === "with") where.push("COALESCE(ps.orders_count, 0) > 0");
  if (filters.orders === "without") where.push("COALESCE(ps.orders_count, 0) = 0");

  if (filters.spent === "0-500") where.push("COALESCE(ps.total_spent, 0) BETWEEN 0 AND 500");
  if (filters.spent === "500-2000")
    where.push("COALESCE(ps.total_spent, 0) > 500 AND COALESCE(ps.total_spent, 0) <= 2000");
  if (filters.spent === "2000+") where.push("COALESCE(ps.total_spent, 0) > 2000");

  if (filters.joined !== "all") {
    const days = Number(filters.joined);
    where.push(`u.created_at >= CURRENT_TIMESTAMP - (${param(days)}::int * INTERVAL '1 day')`);
  }

  if (filters.newsletter === "yes") where.push("u.newsletter_consent = true");
  if (filters.newsletter === "no") where.push("u.newsletter_consent = false");

  if (filters.activity === "recent30") where.push("ps.last_order_at >= CURRENT_TIMESTAMP - INTERVAL '30 days'");
  if (filters.activity === "recent90") where.push("ps.last_order_at >= CURRENT_TIMESTAMP - INTERVAL '90 days'");
  if (filters.activity === "inactive90") {
    where.push("(ps.last_order_at IS NULL OR ps.last_order_at < CURRENT_TIMESTAMP - INTERVAL '90 days')");
  }

  return { where: where.join(" AND "), params };
}

export async function listCustomers(filters: CustomerFilters) {
  const { where, params } = getConditions(filters);
  const orderBy = sorts[filters.sort];

  const countSql = `${statsSql} SELECT COUNT(*)::int AS total ${fromSql} WHERE ${where}`;
  const [countRow] = await db.$queryRawUnsafe<{ total: number }[]>(countSql, ...params);
  const total = Number(countRow?.total ?? 0);

  const dataSql = `
        ${statsSql}
        SELECT u.id, u.name, u.email, u.phone, u.created_at, u.newsletter_consent,
               u.is_blocked, u.blocked_at,
               COALESCE(ps.orders_count, 0)::int AS orders_count,
               COALESCE(ps.total_spent, 0) AS total_spent,
               ps.last_order_at
        ${fromSql}
        WHERE ${where}
        ORDER BY ${orderBy}
        LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

  const rows = await db.$queryRawUnsafe<CustomerRow[]>(
    dataSql,
    ...params,
    filters.limit,
    (filters.page - 1) * filters.limit
  );

  return {
    data: rows.map((row) => ({
      ...row,
      orders_count: Number(row.orders_count),
      total_spent: Number(row.total_spent),
    })),
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages: Math.ceil(total / filters.limit),
  };
}

export async function getCustomer(id: number) {
  const customer = await db.users.findFirst({
    where: { id, OR: [{ role: { not: "admin" } }, { role: null }] },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      newsletter_consent: true,
      is_blocked: true,
      blocked_at: true,
      blocked_reason: true,
      created_at: true,
      addresses: {
        select: {
          id: true,
          name: true,
          phone: true,
          country: true,
          city: true,
          postal_code: true,
          street: true,
          building: true,
          apartment: true,
          is_default: true,
        },
      },
      orders: {
        select: {
          id: true,
          status: true,
          created_at: true,
          total: true,
          payments: {
            select: { status: true },
            orderBy: { created_at: "desc" },
            take: 1,
          },
        },
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
      },
    },
  });

  if (!customer) return null;

  return {
    ...customer,
    orders_count: customer.orders.length,
    total_spent: customer.orders
      .filter((order) => order.status === "delivered")
      .reduce((sum, order) => sum + Number(order.total), 0),
  };
}

export async function changeCustomerBlocked(id: number, blocked: boolean, reason: string | null, adminId: number) {
  return db.$transaction(async (tx) => {
    const existing = await tx.users.findUnique({
      where: { id },
      select: { id: true, role: true, is_blocked: true },
    });

    if (!existing || existing.role === "admin") throw new Error("Customer not found");
    if (existing.id === adminId) throw new Error("Cannot block your own account");
    if (existing.is_blocked === blocked)
      throw new Error(blocked ? "Customer is already blocked" : "Customer is not blocked");

    await tx.users.update({
      where: { id },
      data: {
        is_blocked: blocked,
        blocked_at: blocked ? new Date() : null,
        blocked_reason: blocked ? reason : null,
      },
    });

    await tx.customer_access_events.create({
      data: {
        user_id: id,
        admin_id: adminId,
        action: blocked ? "blocked" : "unblocked",
        reason: blocked ? reason : null,
      },
    });

    return true;
  });
}
