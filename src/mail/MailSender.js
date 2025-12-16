const nodemailer = require('nodemailer');
const config = require('../utils/config');

class MailSender {
  constructor() {
    // Inisialisasi transporter SMTP
    this._transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465, // true untuk 465
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
    });
  }

  // Kirim email dengan lampiran JSON playlist
  async sendEmail(targetEmail, content) {
    const message = {
      from: config.smtp.user,
      to: targetEmail,
      subject: 'Ekspor Playlist',
      text: 'Terlampir hasil ekspor playlist dalam format JSON.',
      attachments: [
        {
          filename: 'playlist.json',
          content,
        },
      ],
    };

    const info = await this._transporter.sendMail(message);
    return info;
  }
}

module.exports = MailSender;