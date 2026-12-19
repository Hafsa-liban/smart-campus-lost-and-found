// Entry point: loads settings from .env, starts the server and the email sender.
require('dotenv').config();

const app = require('./app');
const { startEmailWorker } = require('./services/email.service');

const PORT = process.env.PORT || 5000;

// Express 5 passes listen errors (e.g. port already in use) to this callback.
app.listen(PORT, (err) => {
  if (err) {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Stop the other server, or change PORT in .env.`);
    } else {
      console.error(err);
    }
    process.exit(1);
  }
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Email mode: ${process.env.EMAIL_MODE || 'console'}`);
  startEmailWorker();
});