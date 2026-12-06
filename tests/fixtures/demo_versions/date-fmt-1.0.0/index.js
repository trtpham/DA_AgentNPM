const locales = require('./locales.json');

module.exports = (date, locale = 'en') => {
  const names = locales[locale] || locales.en;
  return `${names[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
};
