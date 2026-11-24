import { Router, type IRouter } from "express";
import { GetWhatsNewResponse } from "@workspace/api-zod";
import { getWhatsNewFeed } from "../lib/whats-new-feed";

const router: IRouter = Router();

router.get("/whats-new", async (req, res): Promise<void> => {
  const data = await getWhatsNewFeed(req.query.refresh === "true");
  res.setHeader("Cache-Control", "no-store");
  res.json(GetWhatsNewResponse.parse(data));
});

export default router;
