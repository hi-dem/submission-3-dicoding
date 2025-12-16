require('dotenv').config();
const amqp = require('amqplib');
const config = require('../utils/config');

const CollaborationsService = require('../services/CollaborationsService');
const PlaylistsService = require('../services/PlaylistsService');
const ExportService = require('../services/ExportService');
const MailSender = require('../mail/MailSender');

// Inisialisasi service (akses DB & SMTP)
const collaborationsService = new CollaborationsService();
const playlistsService = new PlaylistsService(collaborationsService);
const exportService = new ExportService();
const mailSender = new MailSender();

const QUEUE = 'export:playlists';

(async () => {
  let connection;
  let channel;

  try {
    // Koneksi ke RabbitMQ
    connection = await amqp.connect(config.rabbitMq.server);
    channel = await connection.createChannel();
    await channel.assertQueue(QUEUE, { durable: true });

    console.log(`[Worker] Listening on queue "${QUEUE}"`);

    // Konsumsi pesan export
    channel.consume(
      QUEUE,
      async (msg) => {
        if (!msg) return;

        try {
          // Parse payload queue
          const { playlistId, targetEmail } = JSON.parse(msg.content.toString());

          // Ambil data playlist untuk diekspor
          const data = await playlistsService.getPlaylistExportData(playlistId);
          const content = exportService.formatPlaylistExport(data.playlist);

          // Kirim email dengan lampiran JSON
          await mailSender.sendEmail(targetEmail, content);

          console.log(`[Worker] ✅ Exported playlist ${playlistId} -> ${targetEmail}`);
          channel.ack(msg); // tandai selesai
        } catch (err) {
          console.error('[Worker] ❌ Error processing message:', err);
          // drop pesan agar tidak infinite retry
          channel.nack(msg, false, false);
        }
      },
      { noAck: false }
    );
  } catch (err) {
    console.error('[Worker] Failed to start consumer:', err);
    if (channel) await channel.close().catch(() => {});
    if (connection) await connection.close().catch(() => {});
    process.exit(1);
  }
})();