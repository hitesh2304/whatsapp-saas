import { Router, type IRouter, type Request, type Response } from "express";
import { db, usersTable, pagesTable, productsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router: IRouter = Router();

async function requireAdmin(req: Request, res: Response) {
  if (!req.session.userId) {
    res.status(401).json({ message: "Not authenticated" });
    return null;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.session.userId)).limit(1);
  if (!user || !user.isAdmin) {
    res.status(403).json({ message: "Admin access required" });
    return null;
  }
  return user;
}

router.get("/admin/users", async (req: Request, res: Response) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const users = await db.select().from(usersTable);
  const pageCounts = await db
    .select({ userId: pagesTable.userId, count: count() })
    .from(pagesTable)
    .groupBy(pagesTable.userId);

  const countMap = new Map(pageCounts.map((p) => [p.userId, p.count]));

  res.json(
    users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      isAdmin: u.isAdmin,
      createdAt: u.createdAt.toISOString(),
      pageCount: countMap.get(u.id) ?? 0,
    })),
  );
});

router.post("/admin/users/:id/toggle-admin", async (req: Request, res: Response) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const targetId = parseInt(req.params.id);
  if (targetId === admin.id) {
    res.status(400).json({ message: "Cannot change your own admin status" });
    return;
  }

  const [target] = await db.select().from(usersTable).where(eq(usersTable.id, targetId)).limit(1);
  if (!target) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  await db.update(usersTable).set({ isAdmin: !target.isAdmin }).where(eq(usersTable.id, targetId));

  res.json({ message: target.isAdmin ? "Admin removed" : "Admin granted" });
});

router.get("/admin/stats", async (req: Request, res: Response) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const [userCount] = await db.select({ count: count() }).from(usersTable);
  const [pageCount] = await db.select({ count: count() }).from(pagesTable);
  const [productCount] = await db.select({ count: count() }).from(productsTable);

  res.json({
    totalUsers: Number(userCount?.count ?? 0),
    totalPages: Number(pageCount?.count ?? 0),
    totalProducts: Number(productCount?.count ?? 0),
  });
});

export default router;
