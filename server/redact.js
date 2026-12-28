// Strips credentials from any text that is about to reach a log or a response.
const SECRET_ENV = ['FMP_API_KEY', 'DATABASE_URL', 'JWT_SECRET', 'GMAIL_APP_PASSWORD', 'APP_PASSWORD', 'APP_TOKEN'];
// Shorter values would also match ordinary words in a message.
const MIN_SECRET_LENGTH = 8;

function redact(text) {
  let out = String(text)
    .replace(/(apikey|token)=[^&\s"']*/gi, '$1=***')
    .replace(/([a-z][a-z0-9+.-]*:\/\/)[^\s/"']+@/gi, '$1***@');
  for (const name of SECRET_ENV) {
    const value = process.env[name];
    if (value && value.length >= MIN_SECRET_LENGTH) out = out.split(value).join('***');
  }
  return out;
}

module.exports = { redact };
