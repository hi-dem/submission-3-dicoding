const pool = require('../database/pool');
const ClientError = require('../exceptions/ClientError');
const { generateLikeId } = require('../utils/idGenerator');

class AlbumLikesService {
  constructor(cacheService) {
    this._cacheService = cacheService;
    this._cacheTTL = 1800; // 30 menit
  }

  // Pastikan album ada sebelum operasi
  async _verifyAlbumExists(albumId) {
    const res = await pool.query('SELECT id FROM albums WHERE id=$1', [albumId]);
    if (!res.rowCount) throw new ClientError('Album tidak ditemukan', 404);
  }

  // Tambah like (cek duplikasi, clear cache)
  async likeAlbum(userId, albumId) {
    await this._verifyAlbumExists(albumId);

    const exists = await pool.query(
      'SELECT id FROM user_album_likes WHERE user_id=$1 AND album_id=$2',
      [userId, albumId]
    );
    if (exists.rowCount) throw new ClientError('Anda sudah menyukai album ini', 400);

    const id = generateLikeId();
    await pool.query(
      'INSERT INTO user_album_likes(id,user_id,album_id) VALUES($1,$2,$3)',
      [id, userId, albumId]
    );

    await this._cacheService.delete(`albums:${albumId}:likes`);
    return id;
  }

  // Hapus like (clear cache)
  async unlikeAlbum(userId, albumId) {
    await this._verifyAlbumExists(albumId);

    await pool.query(
      'DELETE FROM user_album_likes WHERE user_id=$1 AND album_id=$2',
      [userId, albumId]
    );

    await this._cacheService.delete(`albums:${albumId}:likes`);
  }

  // Ambil jumlah likes, coba cache dulu
  async getAlbumLikes(albumId) {
    await this._verifyAlbumExists(albumId);

    const cacheKey = `albums:${albumId}:likes`;
    const cached = await this._cacheService.get(cacheKey);
    if (cached !== null) {
      return { likes: cached, source: 'cache' };
    }

    const res = await pool.query(
      'SELECT COUNT(*)::int AS likes FROM user_album_likes WHERE album_id=$1',
      [albumId]
    );
    const likes = res.rows[0].likes || 0;
    await this._cacheService.set(cacheKey, likes, this._cacheTTL);
    return { likes, source: 'db' };
  }
}

module.exports = AlbumLikesService;