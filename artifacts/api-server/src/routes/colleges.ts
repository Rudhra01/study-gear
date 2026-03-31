import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, collegesTable, listingsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/colleges", async (_req, res): Promise<void> => {
  const colleges = await db.select().from(collegesTable).orderBy(collegesTable.name);

  const counts = await db
    .select({
      collegeId: listingsTable.collegeId,
      count: sql<number>`count(*)::int`,
    })
    .from(listingsTable)
    .where(eq(listingsTable.available, true))
    .groupBy(listingsTable.collegeId);

  const countMap = new Map(counts.map((c) => [c.collegeId, c.count]));

  res.json(
    colleges.map((c) => ({
      id: c.id,
      name: c.name,
      location: c.location,
      listingCount: countMap.get(c.id) ?? 0,
    }))
  );
});

router.get("/colleges/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [college] = await db.select().from(collegesTable).where(eq(collegesTable.id, id));
  if (!college) {
    res.status(404).json({ error: "College not found" });
    return;
  }

  const [countRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(listingsTable)
    .where(eq(listingsTable.collegeId, id));

  res.json({
    id: college.id,
    name: college.name,
    location: college.location,
    listingCount: countRow?.count ?? 0,
  });
});

export default router;
