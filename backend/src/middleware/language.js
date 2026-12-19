// SCRUM-57: reads the language the page asks for (Accept-Language: tr or en),
// keeps it in req.lang, and translates "message" and "errors" in every answer.
const { pickLanguage, translate } = require('../utils/translate');

function language(req, res, next) {
  const lang = pickLanguage(req.headers['accept-language']);
  req.lang = lang;
  res.vary('Accept-Language');
  res.setHeader('Content-Language', lang);

  if (lang !== 'en') {
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (body && typeof body === 'object' && !Array.isArray(body)) {
        const copy = { ...body };
        if (typeof copy.message === 'string') copy.message = translate(copy.message, lang);
        if (Array.isArray(copy.errors)) copy.errors = copy.errors.map((e) => translate(e, lang));
        return originalJson(copy);
      }
      return originalJson(body);
    };
  }

  next();
}

module.exports = { language };