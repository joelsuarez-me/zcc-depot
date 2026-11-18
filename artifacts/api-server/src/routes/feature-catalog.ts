import { Router, type IRouter } from "express";
import { GetFeatureCatalogResponse } from "@workspace/api-zod";
import { presenterAccess } from "../middlewares/presenterAccess";
import { getCatalog, syncCatalog, startLinkChecks } from "../lib/feature-catalog/service";

const router: IRouter = Router();
router.use("/feature-catalog", presenterAccess);
router.get("/feature-catalog", async (_req, res): Promise<void> => {
  res.json(GetFeatureCatalogResponse.parse(await getCatalog()));
});
router.post("/feature-catalog/sync", async (_req, res): Promise<void> => {
  res.json(GetFeatureCatalogResponse.parse(await syncCatalog()));
});
router.post("/feature-catalog/check-links", async (_req, res): Promise<void> => {
  await startLinkChecks();
  res.json(GetFeatureCatalogResponse.parse(await getCatalog()));
});
export default router;
