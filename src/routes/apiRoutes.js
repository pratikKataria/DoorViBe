const express = require('express');
const { sendCallNotificationHandler, sendDoorbellNotificationHandler } = require('../controller/notificationController');
const { createAgoraSessionHandler } = require('../controller/agoraController');
const {
  initiateCallHandler,
  getCallHandler,
  acceptCallHandler,
  declineCallHandler,
  cancelCallHandler,
  timeoutCallHandler,
  endCallHandler,
} = require('../controller/callController');
const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.post('/send-call-notification', sendCallNotificationHandler);
router.post('/send-doorbell-notification', sendDoorbellNotificationHandler);
router.post('/agora/session', createAgoraSessionHandler);

router.post('/calls/initiate', initiateCallHandler);
router.get('/calls/:callId', getCallHandler);
router.post('/calls/:callId/accept', acceptCallHandler);
router.post('/calls/:callId/decline', declineCallHandler);
router.post('/calls/:callId/cancel', cancelCallHandler);
router.post('/calls/:callId/timeout', timeoutCallHandler);
router.post('/calls/:callId/end', endCallHandler);

module.exports = router;
