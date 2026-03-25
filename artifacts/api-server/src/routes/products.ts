import { Router, type IRouter, type Request, type Response } from "express";
import { db, productsTable, pagesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

function formatProduct(p: typeof productsTable.$inferSelect) {
  return {
    id: p.id,
    pageId: p.pageId,
    name: p.name,
    description: p.description,
    price: p.price,
    imageUrl: p.imageUrl,
    createdAt: p.createdAt.toISOString(),
  };
}

async function getPageForUser(pageId: number, userId: number, res: Response) {
  const [page] = await db
    .select()
    .from(pagesTable)
    .where(and(eq(pagesTable.id, pageId), eq(pagesTable.userId, userId)))
    .limit(1);
  if (!page) {
    res.status(404).json({ message: "Page not found" });
    return null;
  }
  return page;
}

router.get("/pages/:pageId/products", async (req: Request, res: Response) => {
  if (!req.session.userId) {
    res.status(401).json({ message: "Not authenticated" });
    return;
  }
  const pageId = parseInt(req.params.pageId);
  const page = await getPageForUser(pageId, req.session.userId, res);
  if (!page) return;

  const products = await db.select().from(productsTable).where(eq(productsTable.pageId, pageId));
  res.json(products.map(formatProduct));
});

router.post("/pages/:pageId/products", async (req: Request, res: Response) => {
  if (!req.session.userId) {
    res.status(401).json({ message: "Not authenticated" });
    return;
  }
  const pageId = parseInt(req.params.pageId);
  const page = await getPageForUser(pageId, req.session.userId, res);
  if (!page) return;

  const { name, description, price, imageUrl } = req.body;
  if (!name) {
    res.status(400).json({ message: "Product name is required" });
    return;
  }

  const [product] = await db
    .insert(productsTable)
    .values({ pageId, name, description: description || null, price: price || null, imageUrl: imageUrl || null })
    .returning();

  res.status(201).json(formatProduct(product));
});

router.put("/pages/:pageId/products/:productId", async (req: Request, res: Response) => {
  if (!req.session.userId) {
    res.status(401).json({ message: "Not authenticated" });
    return;
  }
  const pageId = parseInt(req.params.pageId);
  const productId = parseInt(req.params.productId);
  const page = await getPageForUser(pageId, req.session.userId, res);
  if (!page) return;

  const { name, description, price, imageUrl } = req.body;

  const [updated] = await db
    .update(productsTable)
    .set({
      name: name,
      description: description !== undefined ? description : undefined,
      price: price !== undefined ? price : undefined,
      imageUrl: imageUrl !== undefined ? imageUrl : undefined,
    })
    .where(and(eq(productsTable.id, productId), eq(productsTable.pageId, pageId)))
    .returning();

  if (!updated) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  res.json(formatProduct(updated));
});

router.delete("/pages/:pageId/products/:productId", async (req: Request, res: Response) => {
  if (!req.session.userId) {
    res.status(401).json({ message: "Not authenticated" });
    return;
  }
  const pageId = parseInt(req.params.pageId);
  const productId = parseInt(req.params.productId);
  const page = await getPageForUser(pageId, req.session.userId, res);
  if (!page) return;

  await db
    .delete(productsTable)
    .where(and(eq(productsTable.id, productId), eq(productsTable.pageId, pageId)));

  res.json({ message: "Product deleted" });
});

export default router;
