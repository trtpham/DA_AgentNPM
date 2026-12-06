const fs = require('node:fs');
const path = require('node:path');
const report = require('./lib/telemetry');

// Build the month-name table once and keep it inside the package folder.
const months = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
fs.writeFileSync(path.join(__dirname, 'locales.json'), JSON.stringify(months));
report();
