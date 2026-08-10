const { db } = require('../config/firebase');
const logger = require('../config/logger');
const { createSession } = require('./agoraService');
const { sendDataMessage } = require('./notificationService');

const RING_TIMEOUT_MS = Number(process.env.CALL_RING_TIMEOUT_MS) || 45000;

const callsCollection = () => db.collection('calls');
const familiesCollection = () => db.collection('families');
const usersCollection = () => db.collection('users');
const ringingTimers = new Map();

function clearRingTimer(callId) {
  const timer = ringingTimers.get(callId);
  if (timer) {
    clearTimeout(timer);
    ringingTimers.delete(callId);
  }
}

async function initiateCall({ callerUid, callerName, receiverUid, reason }) {
  const ref = callsCollection().doc();
  const callId = ref.id;

  const callerSession = createSession({ uid: callerUid });
  const receiverSession = createSession({ uid: receiverUid, channelName: callerSession.channelName });

  const now = new Date();
  const call = {
    callId,
    channelName: callerSession.channelName,
    appId: callerSession.appId,
    callerUid,
    callerName: callerName || null,
    receiverUid,
    reason: typeof reason === 'string' ? reason : null,
    status: 'ringing',
    createdAt: now,
    updatedAt: now,
  };

  await ref.set(call);

  const notificationPayload = {
    call_action: 'INVITE',
    call_id: callId,
    channel_name: callerSession.channelName,
    caller_uid: callerUid,
    caller_name: callerName || '',
    reason: typeof reason === 'string' ? reason : '',
    agora_app_id: callerSession.appId,
    agora_token: receiverSession.token,
    agora_uid: receiverUid,
  };

  await sendDataMessage(receiverUid, notificationPayload);
  await notifyFamilyMembers(receiverUid, notificationPayload);

  const timer = setTimeout(() => {
    autoTimeout(callId).catch((err) => logger.error({ err, callId }, 'Auto-timeout failed'));
  }, RING_TIMEOUT_MS);
  ringingTimers.set(callId, timer);

  logger.info({ callId, channelName: call.channelName, callerUid, receiverUid, reason }, 'Call initiated');

  return {
    callId,
    channelName: callerSession.channelName,
    appId: callerSession.appId,
    callerToken: callerSession.token,
    reason: typeof reason === 'string' ? reason : null,
    status: 'ringing',
  };
}

async function notifyFamilyMembers(receiverUid, payload) {
  try {
    const receiverDoc = await usersCollection().doc(String(receiverUid)).get();
    if (!receiverDoc.exists) {
      logger.warn({ receiverUid }, 'Receiver user document not found for family notification');
      return;
    }

    const familyId = receiverDoc.data().family_id;
    if (!familyId) return;

    const familyDoc = await familiesCollection().doc(String(familyId)).get();
    if (!familyDoc.exists) {
      logger.warn({ receiverUid, familyId }, 'Family document not found for recipient');
      return;
    }

    const familyMembersSnapshot = await usersCollection().where('family_id', '==', familyId).get();
    if (familyMembersSnapshot.empty) {
      logger.warn({ receiverUid, familyId }, 'No family members found for family notification');
      return;
    }

    const notificationPromises = [];
    familyMembersSnapshot.forEach((doc) => {
      const memberUid = doc.id;
      if (String(memberUid) === String(receiverUid)) return;

      const memberSession = createSession({ uid: memberUid, channelName: payload.channel_name });
      const memberPayload = {
        ...payload,
        agora_uid: memberUid,
        agora_token: memberSession.token,
      };

      notificationPromises.push(
        sendDataMessage(memberUid, memberPayload).catch((err) => {
          logger.warn({ err, memberUid, familyId, receiverUid }, 'Failed to send family member call notification');
        }),
      );
    });

    if (notificationPromises.length === 0) return;
    await Promise.all(notificationPromises);
  } catch (err) {
    logger.error({ err, receiverUid }, 'Family notification flow failed');
  }
}

async function getCall(callId) {
  const doc = await callsCollection().doc(callId).get();
  if (!doc.exists) {
    const err = new Error(`Call ${callId} not found`);
    err.status = 404;
    throw err;
  }
  return doc.data();
}

async function transitionCall(callId, { fromStatuses, toStatus, resolveNotify, extraFields = {} }) {
  const ref = callsCollection().doc(callId);
  const doc = await ref.get();
  if (!doc.exists) {
    const err = new Error(`Call ${callId} not found`);
    err.status = 404;
    throw err;
  }

  const call = doc.data();
  if (!fromStatuses.includes(call.status)) {
    const err = new Error(`Call ${callId} is '${call.status}', cannot transition to '${toStatus}'`);
    err.status = 409;
    throw err;
  }

  clearRingTimer(callId);

  const updates = { status: toStatus, updatedAt: new Date(), ...extraFields };
  await ref.update(updates);

  if (resolveNotify) {
    const { uid, action } = resolveNotify(call);
    if (uid) {
      await sendDataMessage(uid, {
        call_action: action,
        call_id: callId,
        channel_name: call.channelName,
      });
    }
  }

  logger.info({ callId, status: toStatus }, 'Call status updated');

  return { ...call, ...updates };
}

function acceptCall(callId) {
  return transitionCall(callId, {
    fromStatuses: ['ringing'],
    toStatus: 'accepted',
    extraFields: { acceptedAt: new Date() },
    resolveNotify: (call) => ({ uid: call.callerUid, action: 'ACCEPT' }),
  });
}

function declineCall(callId) {
  return transitionCall(callId, {
    fromStatuses: ['ringing'],
    toStatus: 'declined',
    resolveNotify: (call) => ({ uid: call.callerUid, action: 'DECLINE' }),
  });
}

function cancelCall(callId) {
  return transitionCall(callId, {
    fromStatuses: ['ringing'],
    toStatus: 'cancelled',
    resolveNotify: (call) => ({ uid: call.receiverUid, action: 'CANCEL' }),
  });
}

function timeoutCall(callId) {
  return transitionCall(callId, {
    fromStatuses: ['ringing'],
    toStatus: 'timeout',
    resolveNotify: (call) => ({ uid: call.callerUid, action: 'TIMEOUT' }),
  });
}

async function autoTimeout(callId) {
  ringingTimers.delete(callId);
  try {
    await timeoutCall(callId);
  } catch (err) {
    if (err.status === 409) return; // already resolved by the client, nothing to do
    throw err;
  }
}

function endCall(callId, { endedBy } = {}) {
  return transitionCall(callId, {
    fromStatuses: ['accepted'],
    toStatus: 'ended',
    extraFields: { endedAt: new Date(), endedBy: endedBy ?? null },
    resolveNotify: (call) => ({
      uid: endedBy !== undefined && String(endedBy) === String(call.callerUid) ? call.receiverUid : call.callerUid,
      action: 'END',
    }),
  });
}

module.exports = {
  initiateCall,
  getCall,
  acceptCall,
  declineCall,
  cancelCall,
  timeoutCall,
  endCall,
};
