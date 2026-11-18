import { Router, type IRouter } from 'express';
import { presenterAccess } from '../middlewares/presenterAccess';

/** Read-only safe default. No LinkedIn scraping, mailbox access, or outbound mail. */
const router: IRouter = Router();
router.get('/community-monitor/status', presenterAccess, (_req, res): void => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.json({
    connected: false,
    configured: false,
    source: 'Gmail notifications',
    groupId: '12777365',
    recipient: 'Joel.Suarez@zendesk.com',
    frequency: 'Immediate',
    aiSummaries: true,
    directLinks: true,
    posts: [],
    alerts: [],
    lastCheck: null,
    warning: 'Mailbox OAuth, persistent storage, summarization, and email delivery are not yet configured. No monitoring or notifications are running.'
  });
});
export default router;
