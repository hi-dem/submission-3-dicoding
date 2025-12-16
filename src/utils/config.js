require('dotenv').config();

// Konfigurasi terpusat: host/port server, lokasi upload, public URL, koneksi MQ/Redis/SMTP.
const config = {
  app: {
    host: process.env.HOST || 'localhost',
    port: Number(process.env.PORT || 5000),
    // Folder penyimpanan file upload lokal
    uploadDir: process.env.UPLOAD_DIR || `${__dirname}/../uploads`,
    // Digunakan untuk membentuk URL publik cover
    publicUrl: process.env.PUBLIC_URL || `http://${process.env.HOST || 'localhost'}:${process.env.PORT || 5000}`,
  },
  rabbitMq: {
    server: process.env.RABBITMQ_SERVER,
  },
  redis: {
    host: process.env.REDIS_SERVER,
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
};

module.exports = config;