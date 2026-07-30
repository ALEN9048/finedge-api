const fs = require('fs/promises');
const path = require('path');

/**
 * Minimal JSON-file backed data store.
 * Each entity (users, transactions, budgets) gets its own file under src/data.
 * All reads/writes are async and serialized per-file with a simple write queue
 * to avoid corrupting the file when multiple requests write concurrently.
 */
class FileStore {
  constructor(fileName) {
    this.filePath = path.join(__dirname, '..', 'data', fileName);
    this._writeChain = Promise.resolve();
  }

  async _ensureFile() {
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      await fs.writeFile(this.filePath, '[]', 'utf-8');
    }
  }

  async readAll() {
    await this._ensureFile();
    const raw = await fs.readFile(this.filePath, 'utf-8');
    try {
      return JSON.parse(raw || '[]');
    } catch {
      return [];
    }
  }

  async writeAll(records) {
    // Queue writes so concurrent calls don't race on the same file.
    this._writeChain = this._writeChain.then(() =>
      fs.writeFile(this.filePath, JSON.stringify(records, null, 2), 'utf-8')
    );
    return this._writeChain;
  }

  async findAll(predicate = () => true) {
    const records = await this.readAll();
    return records.filter(predicate);
  }

  async findOne(predicate) {
    const records = await this.readAll();
    return records.find(predicate) || null;
  }

  async insert(record) {
    const records = await this.readAll();
    records.push(record);
    await this.writeAll(records);
    return record;
  }

  async updateOne(predicate, updates) {
    const records = await this.readAll();
    const index = records.findIndex(predicate);
    if (index === -1) return null;
    records[index] = { ...records[index], ...updates, updatedAt: new Date().toISOString() };
    await this.writeAll(records);
    return records[index];
  }

  async deleteOne(predicate) {
    const records = await this.readAll();
    const index = records.findIndex(predicate);
    if (index === -1) return false;
    records.splice(index, 1);
    await this.writeAll(records);
    return true;
  }
}

module.exports = FileStore;
