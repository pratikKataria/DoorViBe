const callService = require('../services/callService');

async function initiateCallHandler(req, res, next) {
  try {
    const { callerUid, callerName, receiverUid, reason } = req.body || {};
    if (callerUid === undefined || receiverUid === undefined) {
      return res.status(400).json({ success: false, error: 'Missing fields: callerUid, receiverUid' });
    }
    if (reason !== undefined && typeof reason !== 'string') {
      return res.status(400).json({ success: false, error: 'Field reason must be a string' });
    }

    const call = await callService.initiateCall({ callerUid, callerName, receiverUid, reason });
    res.status(201).json({ success: true, call });
  } catch (err) {
    next(err);
  }
}

async function getCallHandler(req, res, next) {
  try {
    const call = await callService.getCall(req.params.callId);
    res.status(200).json({ success: true, call });
  } catch (err) {
    next(err);
  }
}

async function acceptCallHandler(req, res, next) {
  try {
    const call = await callService.acceptCall(req.params.callId);
    res.status(200).json({ success: true, call });
  } catch (err) {
    next(err);
  }
}

async function declineCallHandler(req, res, next) {
  try {
    const call = await callService.declineCall(req.params.callId);
    res.status(200).json({ success: true, call });
  } catch (err) {
    next(err);
  }
}

async function cancelCallHandler(req, res, next) {
  try {
    const call = await callService.cancelCall(req.params.callId);
    res.status(200).json({ success: true, call });
  } catch (err) {
    next(err);
  }
}

async function timeoutCallHandler(req, res, next) {
  try {
    const call = await callService.timeoutCall(req.params.callId);
    res.status(200).json({ success: true, call });
  } catch (err) {
    next(err);
  }
}

async function endCallHandler(req, res, next) {
  try {
    const { endedBy } = req.body || {};
    const call = await callService.endCall(req.params.callId, { endedBy });
    res.status(200).json({ success: true, call });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  initiateCallHandler,
  getCallHandler,
  acceptCallHandler,
  declineCallHandler,
  cancelCallHandler,
  timeoutCallHandler,
  endCallHandler,
};
