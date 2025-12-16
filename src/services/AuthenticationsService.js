const pool = require('../database/pool');
const ClientError = require('../exceptions/ClientError');

class AuthenticationsService {
  // Simpan refresh token
  async addRefreshToken(token) {
    try {
      if (!token || typeof token !== 'string') throw new ClientError('Token invalid', 400);
      const trimmedToken = token.trim();
      if (trimmedToken === '') throw new ClientError('Token kosong', 400);

      await pool.query('INSERT INTO authentications(token) VALUES($1)', [trimmedToken]);
    } catch (error) {
      if (error instanceof ClientError) throw error;
      console.error('[ADD TOKEN] Error:', error.message);
      throw new ClientError('Gagal menyimpan refresh token', 400);
    }
  }

  // Validasi refresh token ada di DB
  async verifyRefreshToken(token) {
    try {
      if (!token || typeof token !== 'string') throw new ClientError('Token invalid', 400);
      const trimmedToken = token.trim();
      if (trimmedToken === '') throw new ClientError('Token kosong', 400);

      const result = await pool.query('SELECT token FROM authentications WHERE token = $1', [trimmedToken]);
      if (!result.rowCount) throw new ClientError('Refresh token tidak valid', 400);
    } catch (error) {
      if (error instanceof ClientError) throw error;
      console.error('[VERIFY TOKEN] Error:', error.message);
      throw new ClientError('Refresh token tidak valid', 400);
    }
  }

  // Hapus refresh token
  async deleteRefreshToken(token) {
    try {
      if (!token || typeof token !== 'string') throw new ClientError('Token invalid', 400);
      const trimmedToken = token.trim();

      await pool.query('DELETE FROM authentications WHERE token = $1', [trimmedToken]);
    } catch (error) {
      if (error instanceof ClientError) throw error;
      console.error('[DELETE TOKEN] Error:', error.message);
      throw new ClientError('Gagal menghapus refresh token', 400);
    }
  }
}

module.exports = AuthenticationsService;