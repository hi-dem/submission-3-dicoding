const { default: autoBind } = require('auto-bind');
const { validateExportPayload } = require('../validators/exports');

class ExportsHandler {
  constructor(playlistsService, producerService) {
    this._playlistsService = playlistsService;
    this._producerService = producerService;
    autoBind(this);
  }

  // POST /export/playlists/{id} — owner minta export, kirim ke queue
  async postExportPlaylistHandler(request, h) {
    validateExportPayload(request.payload);
    const { id: playlistId } = request.params;
    const { targetEmail } = request.payload;
    const { id: userId } = request.auth.credentials;

    // Hanya owner yang boleh export
    await this._playlistsService.verifyPlaylistOwner(playlistId, userId);

    // Kirim pesan ke RabbitMQ
    await this._producerService.sendMessage({ playlistId, targetEmail });

    const res = h.response({ status: 'success', message: 'Permintaan Anda dalam antrean' });
    res.code(201);
    return res;
  }
}

module.exports = ExportsHandler;