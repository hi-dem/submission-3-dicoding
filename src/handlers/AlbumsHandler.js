const { default: autoBind } = require('auto-bind');
const { validateAlbumPayload } = require('../validators/albums');
const { validateUploadPayload } = require('../validators/uploads');

class AlbumsHandler {
  constructor(albumsService, storageService) {
    this._albumsService = albumsService;
    this._storageService = storageService;
    autoBind(this);
  }

  async postAlbumHandler(request, h) {
    validateAlbumPayload(request.payload);
    const { name, year } = request.payload;
    const albumId = await this._albumsService.addAlbum({ name, year });
    const res = h.response({ status: 'success', data: { albumId } });
    res.code(201);
    return res;
  }

  async getAlbumByIdHandler(request) {
    const { id } = request.params;
    const album = await this._albumsService.getAlbumById(id);
    return { status: 'success', data: { album } };
  }

  async putAlbumByIdHandler(request) {
    validateAlbumPayload(request.payload);
    const { id } = request.params;
    const { name, year } = request.payload;
    await this._albumsService.editAlbumById(id, { name, year });
    return { status: 'success', message: 'Album berhasil diperbarui' };
  }

  async deleteAlbumByIdHandler(request) {
    const { id } = request.params;
    await this._albumsService.deleteAlbumById(id);
    return { status: 'success', message: 'Album berhasil dihapus' };
  }

  async postAlbumCoverHandler(request, h) {
    const { id } = request.params;
    const { cover } = request.payload; // field form-data: cover
    validateUploadPayload(cover);

    const fileBuffer = await this._toBuffer(cover);
    const filename = cover.hapi?.filename || 'cover-upload';

    const { fileUrl } = await this._storageService.writeFile(fileBuffer, filename);
    await this._albumsService.updateAlbumCover(id, fileUrl);

    const res = h.response({ status: 'success', message: 'Sampul berhasil diunggah' });
    res.code(201);
    return res;
  }

  async _toBuffer(file) {
    if (file._data) return file._data; // hapi can provide _data
    const chunks = [];
    for await (const chunk of file) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }
}

module.exports = AlbumsHandler;