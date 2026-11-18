import { Router, type IRouter } from "express";
import { GetCommunityMonitorStatusResponse } from "@workspace/api-zod";
import { presenterAccess } from "../middlewares/presenterAccess";

/** Setup status only: no mailbox client, scheduler, AI service or email transport. */
const router: IRouter = Router();

router.get("/community-monitor/status", presenterAccess, (_req, res): void => {
  res.json(GetCommunityMonitorStatusResponse.parse({
    connected: false,
    configured: false,
    source: "Gmail notifications",
    groupId: "12777365",
    recipient: null,
    frequency: "Not scheduled",
    gmailEnabled: false,
    aiSummaries: false,
    outboundEmailEnabled: false,
    directLinks: false,
    posts: [],
    alerts: [],
    lastCheck: null,
    warning: "Gmail access, persistent storage, AI summarization and email delivery are not configured. No monitoring or notifications are running.",
  }));
});

export default router;
