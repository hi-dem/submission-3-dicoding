const redis = require('redis');
const config = require('../utils/config');

class CacheService {
  constructor() {
    // Client Redis (host dari env)
    this._client = redis.createClient({
      socket: { host: config.redis.host },
    });
    this._client.on('error', (err) => console.error('[Redis] Error:', err));
    this._client.connect();
  }

  // Simpan data dengan TTL default 1800 detik
  async set(key, value, ttlSeconds = 1800) {
    await this._client.set(key, JSON.stringify(value), { EX: ttlSeconds });
  }

  // Ambil data dari cache
  async get(key) {
    const result = await this._client.get(key);
    if (!result) return null;
    return JSON.parse(result);
  }

  // Hapus key cache
  async delete(key) {
    await this._client.del(key);
  }
}

module.exports = CacheService;