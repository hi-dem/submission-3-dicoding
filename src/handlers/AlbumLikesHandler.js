const { default: autoBind } = require('auto-bind');

class AlbumLikesHandler {
  constructor(albumLikesService) {
    this._albumLikesService = albumLikesService;
    autoBind(this);
  }

  async postAlbumLikeHandler(request, h) {
    const { id: albumId } = request.params;
    const { id: userId } = request.auth.credentials;

    await this._albumLikesService.likeAlbum(userId, albumId);

    const res = h.response({ status: 'success', message: 'Berhasil menyukai album' });
    res.code(201);
    return res;
  }

  async deleteAlbumLikeHandler(request) {
    const { id: albumId } = request.params;
    const { id: userId } = request.auth.credentials;

    await this._albumLikesService.unlikeAlbum(userId, albumId);

    return { status: 'success', message: 'Batal menyukai album' };
  }

  async getAlbumLikesHandler(request, h) {
    const { id: albumId } = request.params;
    const { likes, source } = await this._albumLikesService.getAlbumLikes(albumId);

    const res = h.response({ status: 'success', data: { likes } });
    if (source === 'cache') res.header('X-Data-Source', 'cache');
    return res;
  }
}

module.exports = AlbumLikesHandler;