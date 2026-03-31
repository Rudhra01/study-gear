import { Router, type IRouter } from "express";
import { eq, and, gte, lte, ilike, sql, desc } from "drizzle-orm";
import { db, listingsTable, usersTable, collegesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

function buildListingRow(row: {
  listing: typeof listingsTable.$inferSelect;
  sellerName: string | null;
  sellerPhone: string | null;
  collegeName: string | null;
}) {
  return {
    ...row.listing,
    price: Number(row.listing.price),
    sellerName: row.sellerName ?? "",
    sellerPhone: row.sellerPhone ?? null,
    collegeName: row.collegeName ?? null,
    createdAt: row.listing.createdAt.toISOString(),
  };
}

router.get("/listings/stats/summary", async (req, res): Promise<void> => {
  const collegeId = req.query.collegeId ? Number(req.query.collegeId) : undefined;

  const whereClause = collegeId ? eq(listingsTable.collegeId, collegeId) : undefined;

  const [totals] = await db
    .select({
      total: sql<number>`count(*)::int`,
      forSale: sql<number>`sum(case when type='buy' then 1 else 0 end)::int`,
      forLend: sql<number>`sum(case when type='lend' then 1 else 0 end)::int`,
      avgPrice: sql<number>`avg(price::numeric)::float`,
    })
    .from(listingsTable)
    .where(whereClause);

  const categories = await db
    .select({
      category: listingsTable.category,
      count: sql<number>`count(*)::int`,
    })
    .from(listingsTable)
    .where(whereClause)
    .groupBy(listingsTable.category)
    .orderBy(desc(sql`count(*)`));

  res.json({
    totalListings: totals?.total ?? 0,
    forSale: totals?.forSale ?? 0,
    forLend: totals?.forLend ?? 0,
    avgPrice: totals?.avgPrice ?? 0,
    categories: categories.map((c) => ({ category: c.category, count: c.count })),
  });
});

router.get("/listings/featured", async (req, res): Promise<void> => {
  const collegeId = req.query.collegeId ? Number(req.query.collegeId) : undefined;
  const limit = req.query.limit ? Number(req.query.limit) : 6;

  const whereClause = collegeId
    ? and(eq(listingsTable.collegeId, collegeId), eq(listingsTable.available, true))
    : eq(listingsTable.available, true);

  const rows = await db
    .select({
      listing: listingsTable,
      sellerName: usersTable.name,
      sellerPhone: usersTable.phone,
      collegeName: collegesTable.name,
    })
    .from(listingsTable)
    .leftJoin(usersTable, eq(listingsTable.sellerId, usersTable.id))
    .leftJoin(collegesTable, eq(listingsTable.collegeId, collegesTable.id))
    .where(whereClause)
    .orderBy(desc(listingsTable.createdAt))
    .limit(limit);

  res.json(rows.map(buildListingRow));
});

router.get("/listings", async (req, res): Promise<void> => {
  const { collegeId, type, category, condition, minPrice, maxPrice, search, available } = req.query;

  const conditions = [];
  if (collegeId) conditions.push(eq(listingsTable.collegeId, Number(collegeId)));
  if (type) conditions.push(eq(listingsTable.type, String(type)));
  if (category) conditions.push(eq(listingsTable.category, String(category)));
  if (condition) conditions.push(eq(listingsTable.condition, String(condition)));
  if (minPrice) conditions.push(gte(sql`${listingsTable.price}::numeric`, Number(minPrice)));
  if (maxPrice) conditions.push(lte(sql`${listingsTable.price}::numeric`, Number(maxPrice)));
  if (search) conditions.push(ilike(listingsTable.title, `%${String(search)}%`));
  if (available !== undefined) conditions.push(eq(listingsTable.available, available === "true"));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const rows = await db
    .select({
      listing: listingsTable,
      sellerName: usersTable.name,
      sellerPhone: usersTable.phone,
      collegeName: collegesTable.name,
    })
    .from(listingsTable)
    .leftJoin(usersTable, eq(listingsTable.sellerId, usersTable.id))
    .leftJoin(collegesTable, eq(listingsTable.collegeId, collegesTable.id))
    .where(whereClause)
    .orderBy(desc(listingsTable.createdAt));

  res.json(rows.map(buildListingRow));
});

router.post("/listings", requireAuth, async (req, res): Promise<void> => {
  const { title, description, price, condition, category, type, lendDuration, lendTerms, imageUrl, collegeId } = req.body;

  if (!title || !description || price == null || !condition || !category || !type || !collegeId) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const sellerId = req.session!.userId!;

  const [listing] = await db.insert(listingsTable).values({
    title,
    description,
    price: String(price),
    condition,
    category,
    type,
    lendDuration: lendDuration ?? null,
    lendTerms: lendTerms ?? null,
    imageUrl: imageUrl ?? null,
    available: true,
    collegeId: Number(collegeId),
    sellerId,
  }).returning();

  const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, sellerId));
  const [college] = await db.select().from(collegesTable).where(eq(collegesTable.id, listing.collegeId));

  res.status(201).json(buildListingRow({
    listing,
    sellerName: seller?.name ?? null,
    sellerPhone: seller?.phone ?? null,
    collegeName: college?.name ?? null,
  }));
});

router.get("/listings/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [row] = await db
    .select({
      listing: listingsTable,
      sellerName: usersTable.name,
      sellerPhone: usersTable.phone,
      collegeName: collegesTable.name,
    })
    .from(listingsTable)
    .leftJoin(usersTable, eq(listingsTable.sellerId, usersTable.id))
    .leftJoin(collegesTable, eq(listingsTable.collegeId, collegesTable.id))
    .where(eq(listingsTable.id, id));

  if (!row) {
    res.status(404).json({ error: "Listing not found" });
    return;
  }

  res.json(buildListingRow(row));
});

router.patch("/listings/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [existing] = await db.select().from(listingsTable).where(eq(listingsTable.id, id));
  if (!existing) {
    res.status(404).json({ error: "Listing not found" });
    return;
  }

  if (existing.sellerId !== req.session!.userId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const { title, description, price, condition, category, lendDuration, lendTerms, imageUrl, available } = req.body;
  const updates: Record<string, unknown> = {};
  if (title) updates.title = title;
  if (description) updates.description = description;
  if (price != null) updates.price = String(price);
  if (condition) updates.condition = condition;
  if (category) updates.category = category;
  if (lendDuration !== undefined) updates.lendDuration = lendDuration;
  if (lendTerms !== undefined) updates.lendTerms = lendTerms;
  if (imageUrl !== undefined) updates.imageUrl = imageUrl;
  if (available !== undefined) updates.available = available;

  const [listing] = await db.update(listingsTable).set(updates).where(eq(listingsTable.id, id)).returning();

  const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, listing.sellerId));
  const [college] = await db.select().from(collegesTable).where(eq(collegesTable.id, listing.collegeId));

  res.json(buildListingRow({
    listing,
    sellerName: seller?.name ?? null,
    sellerPhone: seller?.phone ?? null,
    collegeName: college?.name ?? null,
  }));
});

router.delete("/listings/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [existing] = await db.select().from(listingsTable).where(eq(listingsTable.id, id));
  if (!existing) {
    res.status(404).json({ error: "Listing not found" });
    return;
  }

  if (existing.sellerId !== req.session!.userId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  await db.delete(listingsTable).where(eq(listingsTable.id, id));
  res.json({ message: "Listing deleted" });
});

router.post("/listings/:id/contact", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [existing] = await db.select().from(listingsTable).where(eq(listingsTable.id, id));
  if (!existing) {
    res.status(404).json({ error: "Listing not found" });
    return;
  }

  res.json({ message: "Contact request sent to seller" });
});

export default router;
