const { createSession } = require('../services/agoraService');

function createAgoraSessionHandler(req, res, next) {
  try {
    const { uid, channelName } = req.body || {};
    const session = createSession({ uid, channelName });
    res.status(200).json({ success: true, session });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createAgoraSessionHandler,
};
