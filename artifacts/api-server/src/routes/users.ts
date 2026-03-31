import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, listingsTable, collegesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.patch("/users/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const sessionUserId = req.session?.userId;
  if (sessionUserId !== id) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const { name, phone, role, collegeId } = req.body;
  const updates: Record<string, unknown> = {};
  if (name) updates.name = name;
  if (phone !== undefined) updates.phone = phone;
  if (role) updates.role = role;
  if (collegeId) updates.collegeId = Number(collegeId);

  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const [college] = await db.select().from(collegesTable).where(eq(collegesTable.id, user.collegeId));

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    collegeId: user.collegeId,
    collegeName: college?.name ?? null,
    phone: user.phone,
    createdAt: user.createdAt.toISOString(),
  });
});

router.get("/users/:id/listings", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const listings = await db
    .select({
      listing: listingsTable,
      sellerName: usersTable.name,
      sellerPhone: usersTable.phone,
      collegeName: collegesTable.name,
    })
    .from(listingsTable)
    .leftJoin(usersTable, eq(listingsTable.sellerId, usersTable.id))
    .leftJoin(collegesTable, eq(listingsTable.collegeId, collegesTable.id))
    .where(eq(listingsTable.sellerId, id))
    .orderBy(listingsTable.createdAt);

  res.json(
    listings.map((row) => ({
      ...row.listing,
      price: Number(row.listing.price),
      sellerName: row.sellerName ?? "",
      sellerPhone: row.sellerPhone ?? null,
      collegeName: row.collegeName ?? null,
      createdAt: row.listing.createdAt.toISOString(),
    }))
  );
});

export default router;
