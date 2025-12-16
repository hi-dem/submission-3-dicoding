module.exports = ({
  usersHandler,
  authenticationsHandler,
  albumsHandler,
  songsHandler,
  playlistsHandler,
  collaborationsHandler,
  albumLikesHandler,
  exportsHandler
}) => [
  // Users
  { method: 'POST', path: '/users', handler: usersHandler.postUserHandler },

  // Auth
  { method: 'POST', path: '/authentications', handler: authenticationsHandler.postAuthenticationHandler },
  { method: 'PUT', path: '/authentications', handler: authenticationsHandler.putAuthenticationHandler },
  { method: 'DELETE', path: '/authentications', handler: authenticationsHandler.deleteAuthenticationHandler },

  // Albums (CRUD)
  { method: 'POST', path: '/albums', handler: albumsHandler.postAlbumHandler },
  { method: 'GET', path: '/albums/{id}', handler: albumsHandler.getAlbumByIdHandler },
  { method: 'PUT', path: '/albums/{id}', handler: albumsHandler.putAlbumByIdHandler },
  { method: 'DELETE', path: '/albums/{id}', handler: albumsHandler.deleteAlbumByIdHandler },

  // Album cover upload (auth, multipart)
  {
    method: 'POST',
    path: '/albums/{id}/covers',
    handler: albumsHandler.postAlbumCoverHandler,
    options: {
      auth: 'openmusic_jwt',
      payload: {
        allow: 'multipart/form-data',
        multipart: true,
        output: 'stream',
        parse: true,
        maxBytes: 512000
      }
    }
  },

  // Album likes
  { method: 'POST', path: '/albums/{id}/likes', handler: albumLikesHandler.postAlbumLikeHandler, options: { auth: 'openmusic_jwt' } },
  { method: 'DELETE', path: '/albums/{id}/likes', handler: albumLikesHandler.deleteAlbumLikeHandler, options: { auth: 'openmusic_jwt' } },
  { method: 'GET', path: '/albums/{id}/likes', handler: albumLikesHandler.getAlbumLikesHandler },

  // Songs (CRUD)
  { method: 'POST', path: '/songs', handler: songsHandler.postSongHandler },
  { method: 'GET', path: '/songs', handler: songsHandler.getSongsHandler },
  { method: 'GET', path: '/songs/{id}', handler: songsHandler.getSongByIdHandler },
  { method: 'PUT', path: '/songs/{id}', handler: songsHandler.putSongByIdHandler },
  { method: 'DELETE', path: '/songs/{id}', handler: songsHandler.deleteSongByIdHandler },

  // Playlists (owner)
  { method: 'POST', path: '/playlists', handler: playlistsHandler.postPlaylistHandler, options: { auth: 'openmusic_jwt' } },
  { method: 'GET', path: '/playlists', handler: playlistsHandler.getPlaylistsHandler, options: { auth: 'openmusic_jwt' } },
  { method: 'DELETE', path: '/playlists/{id}', handler: playlistsHandler.deletePlaylistHandler, options: { auth: 'openmusic_jwt' } },

  // Playlist songs (owner/collaborator)
  { method: 'POST', path: '/playlists/{id}/songs', handler: playlistsHandler.postSongToPlaylistHandler, options: { auth: 'openmusic_jwt' } },
  { method: 'GET', path: '/playlists/{id}/songs', handler: playlistsHandler.getPlaylistSongsHandler, options: { auth: 'openmusic_jwt' } },
  { method: 'DELETE', path: '/playlists/{id}/songs', handler: playlistsHandler.deleteSongFromPlaylistHandler, options: { auth: 'openmusic_jwt' } },

  // Playlist activities (owner)
  { method: 'GET', path: '/playlists/{id}/activities', handler: playlistsHandler.getPlaylistActivitiesHandler, options: { auth: 'openmusic_jwt' } },

  // Collaborations (owner)
  { method: 'POST', path: '/collaborations', handler: collaborationsHandler.postCollaborationHandler, options: { auth: 'openmusic_jwt' } },
  { method: 'DELETE', path: '/collaborations', handler: collaborationsHandler.deleteCollaborationHandler, options: { auth: 'openmusic_jwt' } },

  // Export playlist (owner)
  { method: 'POST', path: '/export/playlists/{id}', handler: exportsHandler.postExportPlaylistHandler, options: { auth: 'openmusic_jwt' } }
];