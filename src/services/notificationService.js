const { getMessaging } = require('firebase-admin/messaging');
const { db } = require('../config/firebase');
const logger = require('../config/logger');

async function getFcmToken(uid) {
  const doc = await db.collection('users').doc(String(uid)).get();
  if (!doc.exists) return null;
  return doc.data().fcm_token || null;
}

async function sendDataMessage(uid, data) {
  const fcmToken = await getFcmToken(uid);
  if (!fcmToken) {
    logger.warn({ uid }, 'No FCM token found for user');
    const err = new Error(`No FCM token found for uid ${uid}`);
    err.status = 404;
    throw err;
  }

  const stringData = Object.fromEntries(Object.entries(data).map(([key, value]) => [key, String(value)]));

  const message = {
    token: fcmToken,
    data: stringData,
    android: { priority: 'high' },
    apns: { headers: { 'apns-priority': '10' } },
  };

  const messageId = await getMessaging().send(message);
  logger.info({ uid, messageId, data: stringData }, 'Push notification sent');
  return messageId;
}

async function sendCallNotification({ receiverUid }) {
  return sendDataMessage(receiverUid, { type: 'call' });
}

async function sendDoorbellNotification({ receiverUid, visitorUid, visitorName }) {
  return sendDataMessage(receiverUid, {
    type: 'doorbell',
    action: 'RING',
    visitor_uid: visitorUid || '',
    visitor_name: visitorName || '',
    timestamp: Date.now(),
  });
}

module.exports = {
  getFcmToken,
  sendDataMessage,
  sendCallNotification,
  sendDoorbellNotification,
};
