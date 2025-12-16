/* eslint-disable camelcase */

exports.shorthands = undefined;

// Migrasi v3: kolom cover & tabel likes album
exports.up = (pgm) => {
  // Tambah cover path/URL di albums
  pgm.addColumn('albums', { cover: { type: 'text', notNull: false } });

  // Tabel likes album
  pgm.createTable('user_album_likes', {
    id: { type: 'text', primaryKey: true },
    user_id: { type: 'text', notNull: true, references: 'users(id)', onDelete: 'CASCADE' },
    album_id: { type: 'text', notNull: true, references: 'albums(id)', onDelete: 'CASCADE' }
  });

  // Satu user tidak bisa like album yang sama dua kali
  pgm.addConstraint('user_album_likes', 'unique_user_album_like', {
    unique: ['user_id', 'album_id']
  });

  // Index untuk hitung likes per album lebih cepat
  pgm.createIndex('user_album_likes', 'album_id');
};

// Rollback v3
exports.down = (pgm) => {
  pgm.dropIndex('user_album_likes', 'album_id', { ifExists: true });
  pgm.dropTable('user_album_likes');
  pgm.dropColumn('albums', 'cover');
};