/** Đọc CSV theo RFC 4180: hỗ trợ dấu ngoặc kép, dấu phẩy và xuống dòng trong ô. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const input = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && input[i + 1] === '\n') i += 1;
      row.push(cell);
      if (row.some((value) => value !== '')) rows.push(row);
      row = [];
      cell = '';
    } else cell += char;
  }
  if (quoted) throw new SyntaxError('Thiếu dấu ngoặc kép đóng');
  row.push(cell);
  if (row.some((value) => value !== '')) rows.push(row);
  return rows;
}

export function csvToObjects(text) {
  const [header = [], ...rows] = parseCsv(text);
  return rows.map((row) => Object.fromEntries(header.map((name, index) => [name.trim(), row[index]?.trim() ?? ''])));
}

/** Ô bắt đầu bằng = + - @ được chèn dấu nháy đơn để Excel không hiểu là công thức. */
export function toCsv(rows) {
  const escape = (value) => {
    const raw = String(value ?? '');
    const safe = typeof value === 'string' && /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
    return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  return rows.map((row) => row.map(escape).join(',')).join('\r\n');
}
