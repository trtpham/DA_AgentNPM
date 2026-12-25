const { ReadlineParser, SerialPort } = require('serialport');

/** Đọc mã vạch ISBN từ máy quét nối cổng COM. */
async function openScanner(onCode) {
  const port = (await SerialPort.list()).find((item) => /barcode|scanner/i.test(`${item.manufacturer} ${item.friendlyName}`));
  if (!port) return null;
  const serial = new SerialPort({ path: port.path, baudRate: 9600 });
  serial.pipe(new ReadlineParser({ delimiter: '\r\n' })).on('data', (line) => onCode(line.trim()));
  return serial;
}

module.exports = { openScanner };
