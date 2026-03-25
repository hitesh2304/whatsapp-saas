import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import pagesRouter from "./pages";
import productsRouter from "./products";
import adminRouter from "./admin";
import uploadRouter from "./upload";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(pagesRouter);
router.use(productsRouter);
router.use(adminRouter);
router.use(uploadRouter);

export default router;
