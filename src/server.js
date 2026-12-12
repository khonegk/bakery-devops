const app = require('./app');
const { init } = require('./db');
const { log } = require('./log');

const PORT = Number(process.env.PORT || 3000);

init()
  .then(() => {
    app.listen(PORT, () => {
      log('info', `сервер запущен на порту ${PORT}`);
    });
  })
  .catch((err) => {
    log('error', `Нет подключения к базе: ${err.message}`);
    process.exit(1);
  });
