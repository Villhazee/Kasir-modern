require('express-async-errors');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const env = require('./config/env');
const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { uploadDir } = require('./middleware/upload');

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);
app.use(
  cors({
    origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(','),
    credentials: true,
  }),
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (env.nodeEnv !== 'test') app.use(morgan('dev'));

// Static uploads
app.use('/uploads', express.static(uploadDir));

app.use('/api', routes);

app.get('/', (req, res) => {
  res.json({
    name: 'Kasir Modern API',
    version: '1.0.0',
    docs: '/api/health',
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
