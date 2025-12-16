const amqp = require('amqplib');
const config = require('../utils/config');

class ProducerService {
  constructor(queueName = 'export:playlists') {
    this._queueName = queueName;
    this._connection = null;
    this._channel = null;
  }

  // Ambil channel, buat jika belum ada
  async _getChannel() {
    if (this._channel) return this._channel;
    this._connection = await amqp.connect(config.rabbitMq.server);
    this._channel = await this._connection.createChannel();
    await this._channel.assertQueue(this._queueName, { durable: true });
    return this._channel;
  }

  // Kirim pesan ke queue (persistent)
  async sendMessage(message) {
    const channel = await this._getChannel();
    const payload = Buffer.from(JSON.stringify(message));
    await channel.sendToQueue(this._queueName, payload, { persistent: true });
  }

  // Tutup channel/connection bila perlu
  async close() {
    if (this._channel) await this._channel.close();
    if (this._connection) await this._connection.close();
  }
}

module.exports = ProducerService;