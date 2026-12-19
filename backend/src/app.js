// Builds the Express app: middleware, routes and error handling.
const express = require('express');
const cors = require('cors');

const { language } = require('./middleware/language');
const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const categoryRoutes = require('./routes/category.routes');
const lostItemRoutes = require('./routes/lostItem.routes');
const foundItemRoutes = require('./routes/foundItem.routes');
const searchRoutes = require('./routes/search.routes');
const claimRoutes = require('./routes/claim.routes');
const adminRoutes = require('./routes/admin.routes');
const languageRoutes = require('./routes/language.routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Allow the frontend to call this API.
app.use(cors());

// SCRUM-57: read Accept-Language first, so every answer (even errors) is translated.
app.use(language);

// Read JSON request bodies.
app.use(express.json());

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/lost-items', lostItemRoutes);
app.use('/api/found-items', foundItemRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/languages', languageRoutes);

// These must come after all routes.
app.use(notFound);
app.use(errorHandler);

module.exports = app;