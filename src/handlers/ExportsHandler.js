const { default: autoBind } = require('auto-bind');
const { validateExportPayload } = require('../validators/exports');

class ExportsHandler {
  constructor(playlistsService, producerService) {
    this._playlistsService = playlistsService;
    this._producerService = producerService;
    autoBind(this);
  }

  async postExportPlaylistHandler(request, h) {
    validateExportPayload(request.payload);
    const { id: playlistId } = request.params;
    const { targetEmail } = request.payload;
    const { id: userId } = request.auth.credentials;

    await this._playlistsService.verifyPlaylistOwner(playlistId, userId);

    await this._producerService.sendMessage({ playlistId, targetEmail });

    const res = h.response({ status: 'success', message: 'Permintaan Anda dalam antrean' });
    res.code(201);
    return res;
  }
}

module.exports = ExportsHandler;