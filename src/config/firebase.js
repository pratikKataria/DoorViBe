const admin = require('firebase-admin');
const { getFirestore } = require('firebase-admin/firestore');
const logger = require('./logger');

// Parse the environment variable (Heroku passes this as a string)
let serviceAccount;
try {
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
} catch (error) {
  logger.fatal({ err: error }, 'Invalid or missing FIREBASE_SERVICE_ACCOUNT environment variable');
  process.exit(1);
}

admin.initializeApp({
  credential: admin.cert(serviceAccount),
});

const db = getFirestore();

module.exports = {
  admin,
  db,
};