function log(level, msg, extra = {}) {
  const line = {
    time: new Date().toISOString(),
    level,
    msg,
    ...extra,
  };

  console.log(JSON.stringify(line));
}

module.exports = { log };
