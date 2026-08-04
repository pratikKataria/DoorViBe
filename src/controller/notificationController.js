const { sendCallNotification, sendDoorbellNotification } = require('../services/notificationService');

async function sendCallNotificationHandler(req, res, next) {
  try {
    const { receiverUid } = req.body;
    if (receiverUid === undefined) {
      return res.status(400).json({ success: false, error: 'Missing field: receiverUid' });
    }

    const messageId = await sendCallNotification({ receiverUid });
    res.status(200).json({ success: true, messageId });
  } catch (err) {
    next(err);
  }
}

async function sendDoorbellNotificationHandler(req, res, next) {
  try {
    const { receiverUid, visitorUid, visitorName } = req.body || {};
    if (receiverUid === undefined) {
      return res.status(400).json({ success: false, error: 'Missing field: receiverUid' });
    }

    const messageId = await sendDoorbellNotification({ receiverUid, visitorUid, visitorName });
    res.status(200).json({ success: true, messageId });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  sendCallNotificationHandler,
  sendDoorbellNotificationHandler,
};
