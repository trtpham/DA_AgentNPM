const { randomUUID } = require('node:crypto');
const Database = require('better-sqlite3');

const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

/** Kho dữ liệu trên máy quầy: danh mục để tra giá và các đơn chờ gửi. */
function openStore(file) {
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS book (isbn TEXT PRIMARY KEY, title TEXT NOT NULL, author TEXT NOT NULL, search TEXT NOT NULL, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS pending (ref TEXT PRIMARY KEY, payload TEXT NOT NULL, error TEXT, createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
  `);
  const putBook = db.prepare('INSERT INTO book (isbn, title, author, search, data) VALUES (@isbn, @title, @author, @search, @data) ON CONFLICT(isbn) DO UPDATE SET title = excluded.title, author = excluded.author, search = excluded.search, data = excluded.data');
  const byIsbn = db.prepare('SELECT data FROM book WHERE isbn = ?');
  const byText = db.prepare("SELECT data FROM book WHERE search LIKE ? ESCAPE '\\' ORDER BY title LIMIT 8");
  const insert = db.prepare('INSERT INTO pending (ref, payload) VALUES (?, ?)');
  const waiting = db.prepare('SELECT ref, payload FROM pending WHERE error IS NULL ORDER BY createdAt LIMIT 50');
  const remove = db.prepare('DELETE FROM pending WHERE ref = ?');
  const reject = db.prepare('UPDATE pending SET error = ? WHERE ref = ?');

  return {
    saveBooks: db.transaction((books) => {
      for (const { isbn, title, author, price, salePrice, saleEndsAt, stock } of books) putBook.run({ isbn, title, author, search: plain(`${title} ${author}`), data: JSON.stringify({ isbn, title, author, price, salePrice, saleEndsAt, stock }) });
    }),
    findBooks(query) {
      const exact = byIsbn.get(query.trim());
      if (exact) return [JSON.parse(exact.data)];
      return byText.all(`%${plain(query.trim()).replace(/[\\%_]/g, '\\$&')}%`).map((row) => JSON.parse(row.data));
    },
    save(order) {
      const ref = randomUUID();
      insert.run(ref, JSON.stringify({ ...order, clientRef: ref }));
      return ref;
    },
    /** Lỗi mạng thì dừng để gửi lại sau; đơn bị máy chủ từ chối thì để riêng cho nhân viên xử lý. */
    async flush(send) {
      for (const { ref, payload } of waiting.all()) {
        try {
          await send(JSON.parse(payload));
          remove.run(ref);
        } catch (error) {
          if (!error.status || error.status === 401 || error.status >= 500) throw error;
          reject.run(error.message, ref);
        }
      }
    },
    counts: () => db.prepare('SELECT COUNT(*) FILTER (WHERE error IS NULL) AS waiting, COUNT(*) FILTER (WHERE error IS NOT NULL) AS rejected FROM pending').get(),
    rejected: () => db.prepare('SELECT ref, error, createdAt FROM pending WHERE error IS NOT NULL ORDER BY createdAt').all(),
  };
}

module.exports = { openStore };
