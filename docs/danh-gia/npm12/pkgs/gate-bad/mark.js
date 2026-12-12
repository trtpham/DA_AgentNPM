// Harmless test fixture: writes a marker file inside its own package folder only.
require('node:fs').writeFileSync(require('node:path').join(__dirname, 'POSTINSTALL_RAN'), 'yes');
