const Joi = require('joi');
const mime = require('mime-types');
const ClientError = require('../exceptions/ClientError');

// Validasi upload cover: tipe JPG/PNG, ukuran <= 512KB
const MAX_SIZE = 512000; // 500KB
const ALLOWED_MIME = ['image/jpeg', 'image/png'];

const validateUploadPayload = (file) => {
  if (!file) throw new ClientError('Berkas tidak boleh kosong', 400);

  const mimeType = file.hapi?.headers?.['content-type'] || file.mime || file.mimetype;
  if (!ALLOWED_MIME.includes(mimeType)) {
    throw new ClientError('Tipe berkas tidak valid. Hanya JPG/PNG', 400);
  }

  const size = file.hapi?.headers?.['content-length']
    ? Number(file.hapi.headers['content-length'])
    : file._data
      ? file._data.length
      : file.length || 0;

  if (size > MAX_SIZE) {
    throw new ClientError('Ukuran berkas melebihi 512KB', 413);
  }

  // Optional: simpan ekstensi terdeteksi
  file.normalizedExtension = mime.extension(mimeType);

  return true;
};

module.exports = { validateUploadPayload };