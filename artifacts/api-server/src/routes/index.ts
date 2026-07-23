import { Router, type IRouter } from "express";
import healthRouter from "./health";
import missionsRouter from "./missions";
import agentsRouter from "./agents";

const router: IRouter = Router();

router.use(healthRouter);
router.use(missionsRouter);
router.use(agentsRouter);

export default router;
