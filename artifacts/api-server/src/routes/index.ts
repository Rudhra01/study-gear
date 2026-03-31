import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import collegesRouter from "./colleges";
import listingsRouter from "./listings";
import usersRouter from "./users";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(collegesRouter);
router.use(listingsRouter);
router.use(usersRouter);

export default router;
