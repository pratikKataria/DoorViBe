const crypto = require('crypto');
const { RtcTokenBuilder, RtcRole } = require('agora-token');
const logger = require('../config/logger');

const AGORA_APP_ID = process.env.AGORA_APP_ID;
const AGORA_APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE;
const TOKEN_EXPIRY_SECONDS = 86400 * 30; // 30 days

function generateChannelName() {
  const bytes = crypto.randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return `ch_${bytes.toString('hex')}`;
}

function generateUid() {
  let uid;
  do {
    uid = crypto.randomInt(1, 0xffffffff);
  } while (uid === 0);
  return uid;
}

function generateToken(channelName, uid) {
  return RtcTokenBuilder.buildTokenWithUid(
    AGORA_APP_ID,
    AGORA_APP_CERTIFICATE,
    channelName,
    uid,
    RtcRole.PUBLISHER,
    TOKEN_EXPIRY_SECONDS,
    TOKEN_EXPIRY_SECONDS,
  );
}

function createSession({ uid, channelName } = {}) {
  const resolvedChannelName = channelName || generateChannelName();
  const resolvedUid = uid || generateUid();
  const expiry = new Date(Date.now() + TOKEN_EXPIRY_SECONDS * 1000);

  const token = generateToken(resolvedChannelName, resolvedUid);

  const session = {
    appId: AGORA_APP_ID,
    channelName: resolvedChannelName,
    uid: resolvedUid,
    token,
    expiry,
  };

  logger.info({ channelName: resolvedChannelName, uid: resolvedUid, expiry }, 'Agora session created');

  return session;
}

module.exports = {
  createSession,
};
