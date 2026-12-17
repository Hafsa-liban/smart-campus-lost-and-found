// Entry point: loads settings from .env and starts the server.
require('dotenv').config();

const app = require('./app');

const PORT = process.env.PORT || 5000;

// Express 5 passes listen errors (e.g. port already in use) to this callback.
app.listen(PORT, (err) => {
  if (err) {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Stop the other server first (lsof -ti :${PORT} | xargs kill).`);
    } else {
      console.error(err);
    }
    process.exit(1);
  }
  console.log(`Server running on http://localhost:${PORT}`);
});
