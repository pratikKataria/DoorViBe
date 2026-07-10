const logger = require('../config/logger');

function errorHandler(err, req, res, next) {
  (req.log || logger).error({ err }, err.message || 'Unhandled error');
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
}

module.exports = errorHandler;
