import { Router, type IRouter, type Request, type Response } from "express";
import { db, pagesTable, productsTable } from "@workspace/db";
import { eq, and, ilike, or, sql } from "drizzle-orm";

const router: IRouter = Router();

function requireAuth(req: Request, res: Response): number | null {
  if (!req.session.userId) {
    res.status(401).json({ message: "Not authenticated" });
    return null;
  }
  return req.session.userId;
}

function formatPage(page: typeof pagesTable.$inferSelect) {
  return {
    id: page.id,
    userId: page.userId,
    slug: page.slug,
    businessName: page.businessName,
    whatsappNumber: page.whatsappNumber,
    description: page.description,
    brandColor: page.brandColor,
    logoUrl: page.logoUrl,
    defaultMessage: page.defaultMessage,
    createdAt: page.createdAt.toISOString(),
    updatedAt: page.updatedAt.toISOString(),
  };
}

router.get("/pages", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const { search } = req.query;
  let query = db.select().from(pagesTable).where(eq(pagesTable.userId, userId));

  if (search && typeof search === "string") {
    const pages = await db
      .select()
      .from(pagesTable)
      .where(
        and(
          eq(pagesTable.userId, userId),
          or(
            ilike(pagesTable.businessName, `%${search}%`),
            ilike(pagesTable.slug, `%${search}%`),
          ),
        ),
      );
    res.json(pages.map(formatPage));
    return;
  }

  const pages = await query;
  res.json(pages.map(formatPage));
});

router.post("/pages", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const { slug, businessName, whatsappNumber, description, brandColor, logoUrl, defaultMessage } = req.body;

  if (!slug || !businessName || !whatsappNumber) {
    res.status(400).json({ message: "Slug, business name and WhatsApp number are required" });
    return;
  }

  const existing = await db.select().from(pagesTable).where(eq(pagesTable.slug, slug)).limit(1);
  if (existing.length > 0) {
    res.status(400).json({ message: "Slug already taken" });
    return;
  }

  const [page] = await db
    .insert(pagesTable)
    .values({
      userId,
      slug,
      businessName,
      whatsappNumber,
      description: description || null,
      brandColor: brandColor || "#25D366",
      logoUrl: logoUrl || null,
      defaultMessage: defaultMessage || null,
    })
    .returning();

  res.status(201).json(formatPage(page));
});

router.get("/pages/slug/:slug", async (req: Request, res: Response) => {
  const { slug } = req.params;
  const [page] = await db.select().from(pagesTable).where(eq(pagesTable.slug, slug)).limit(1);

  if (!page) {
    res.status(404).json({ message: "Page not found" });
    return;
  }

  const products = await db.select().from(productsTable).where(eq(productsTable.pageId, page.id));

  res.json({
    id: page.id,
    slug: page.slug,
    businessName: page.businessName,
    whatsappNumber: page.whatsappNumber,
    description: page.description,
    brandColor: page.brandColor,
    logoUrl: page.logoUrl,
    defaultMessage: page.defaultMessage,
    products: products.map((p) => ({
      id: p.id,
      pageId: p.pageId,
      name: p.name,
      description: p.description,
      price: p.price,
      imageUrl: p.imageUrl,
      createdAt: p.createdAt.toISOString(),
    })),
  });
});

router.get("/pages/:id", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const id = parseInt(req.params.id);
  const [page] = await db
    .select()
    .from(pagesTable)
    .where(and(eq(pagesTable.id, id), eq(pagesTable.userId, userId)))
    .limit(1);

  if (!page) {
    res.status(404).json({ message: "Page not found" });
    return;
  }

  res.json(formatPage(page));
});

router.put("/pages/:id", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const id = parseInt(req.params.id);
  const [existing] = await db
    .select()
    .from(pagesTable)
    .where(and(eq(pagesTable.id, id), eq(pagesTable.userId, userId)))
    .limit(1);

  if (!existing) {
    res.status(404).json({ message: "Page not found" });
    return;
  }

  const { slug, businessName, whatsappNumber, description, brandColor, logoUrl, defaultMessage } = req.body;

  if (slug && slug !== existing.slug) {
    const taken = await db.select().from(pagesTable).where(eq(pagesTable.slug, slug)).limit(1);
    if (taken.length > 0) {
      res.status(400).json({ message: "Slug already taken" });
      return;
    }
  }

  const [updated] = await db
    .update(pagesTable)
    .set({
      slug: slug ?? existing.slug,
      businessName: businessName ?? existing.businessName,
      whatsappNumber: whatsappNumber ?? existing.whatsappNumber,
      description: description !== undefined ? description : existing.description,
      brandColor: brandColor ?? existing.brandColor,
      logoUrl: logoUrl !== undefined ? logoUrl : existing.logoUrl,
      defaultMessage: defaultMessage !== undefined ? defaultMessage : existing.defaultMessage,
      updatedAt: new Date(),
    })
    .where(eq(pagesTable.id, id))
    .returning();

  res.json(formatPage(updated));
});

router.delete("/pages/:id", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const id = parseInt(req.params.id);
  const [existing] = await db
    .select()
    .from(pagesTable)
    .where(and(eq(pagesTable.id, id), eq(pagesTable.userId, userId)))
    .limit(1);

  if (!existing) {
    res.status(404).json({ message: "Page not found" });
    return;
  }

  await db.delete(pagesTable).where(eq(pagesTable.id, id));
  res.json({ message: "Page deleted" });
});

export default router;
