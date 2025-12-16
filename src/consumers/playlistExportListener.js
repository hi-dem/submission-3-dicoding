require('dotenv').config();
const amqp = require('amqplib');
const config = require('../utils/config');

const CollaborationsService = require('../services/CollaborationsService');
const PlaylistsService = require('../services/PlaylistsService');
const ExportService = require('../services/ExportService');
const MailSender = require('../mail/MailSender');

const collaborationsService = new CollaborationsService();
const playlistsService = new PlaylistsService(collaborationsService);
const exportService = new ExportService();
const mailSender = new MailSender();

const QUEUE = 'export:playlists';

(async () => {
  let connection;
  let channel;

  try {
    connection = await amqp.connect(config.rabbitMq.server);
    channel = await connection.createChannel();
    await channel.assertQueue(QUEUE, { durable: true });

    console.log(`[Worker] Listening on queue "${QUEUE}"`);

    channel.consume(QUEUE, async (msg) => {
      if (!msg) return;

      try {
        const { playlistId, targetEmail } = JSON.parse(msg.content.toString());

        // ambil data playlist
        const data = await playlistsService.getPlaylistExportData(playlistId);
        const content = exportService.formatPlaylistExport(data.playlist);

        // kirim email
        await mailSender.sendEmail(targetEmail, content);

        console.log(`[Worker] ✅ Exported playlist ${playlistId} -> ${targetEmail}`);
        channel.ack(msg);
      } catch (err) {
        console.error('[Worker] ❌ Error processing message:', err);
        // drop message supaya tidak infinite loop
        channel.nack(msg, false, false);
      }
    }, { noAck: false });
  } catch (err) {
    console.error('[Worker] Failed to start consumer:', err);
    if (channel) await channel.close().catch(() => {});
    if (connection) await connection.close().catch(() => {});
    process.exit(1);
  }
})();