const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '..', 'data', 'db.json');

function load() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, '{}', 'utf8');
  }
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    return {};
  }
}

function save(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

const db = {
  get(key) {
    const data = load();
    return data[key] ?? null;
  },
  set(key, value) {
    const data = load();
    data[key] = value;
    save(data);
    return value;
  },
  delete(key) {
    const data = load();
    delete data[key];
    save(data);
  },
  has(key) {
    const data = load();
    return key in data;
  },
};

module.exports = db;
