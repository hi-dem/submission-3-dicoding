require('dotenv').config();

const path = require('path');
const Hapi = require('@hapi/hapi');
const Jwt = require('@hapi/jwt');
const Inert = require('@hapi/inert');

const config = require('./utils/config');

const UsersService = require('./services/UsersService');
const AuthenticationsService = require('./services/AuthenticationsService');
const AlbumsService = require('./services/AlbumsService');
const SongsService = require('./services/SongsService');
const CollaborationsService = require('./services/CollaborationsService');
const PlaylistsService = require('./services/PlaylistsService');
const CacheService = require('./services/CacheService');
const StorageService = require('./services/StorageService');
const AlbumLikesService = require('./services/AlbumLikesService');
const ProducerService = require('./services/ProducerService');

const UsersHandler = require('./handlers/UsersHandler');
const AuthenticationsHandler = require('./handlers/AuthenticationsHandler');
const AlbumsHandler = require('./handlers/AlbumsHandler');
const SongsHandler = require('./handlers/SongsHandler');
const CollaborationsHandler = require('./handlers/CollaborationsHandler');
const PlaylistsHandler = require('./handlers/PlaylistsHandler');
const AlbumLikesHandler = require('./handlers/AlbumLikesHandler');
const ExportsHandler = require('./handlers/ExportsHandler');

const routes = require('./routes');
const ClientError = require('./exceptions/ClientError');

const init = async () => {
  // Setup server Hapi
  const server = Hapi.server({
    port: config.app.port,
    host: config.app.host,
    routes: { cors: { origin: ['*'] } }
  });

  // Register plugin JWT & Inert (static files)
  await server.register([Jwt, Inert]);

  // Strategi auth JWT
  server.auth.strategy('openmusic_jwt', 'jwt', {
    keys: process.env.ACCESS_TOKEN_KEY,
    verify: {
      aud: false,
      iss: false,
      sub: false,
      maxAgeSec: Number(process.env.ACCESS_TOKEN_AGE || 3600)
    },
    validate: (artifacts) => ({
      isValid: true,
      credentials: { id: artifacts.decoded.payload.userId }
    })
  });

  // Inisialisasi service
  const cacheService = new CacheService();
  const storageService = new StorageService();
  const usersService = new UsersService();
  const authenticationsService = new AuthenticationsService();
  const albumsService = new AlbumsService();
  const songsService = new SongsService();
  const collaborationsService = new CollaborationsService();
  const playlistsService = new PlaylistsService(collaborationsService);
  const albumLikesService = new AlbumLikesService(cacheService);
  const producerService = new ProducerService();

  // Inisialisasi handler
  const usersHandler = new UsersHandler(usersService);
  const authenticationsHandler = new AuthenticationsHandler({ usersService, authenticationsService });
  const albumsHandler = new AlbumsHandler(albumsService, storageService);
  const songsHandler = new SongsHandler(songsService);
  const collaborationsHandler = new CollaborationsHandler(collaborationsService, playlistsService);
  const playlistsHandler = new PlaylistsHandler(playlistsService);
  const albumLikesHandler = new AlbumLikesHandler(albumLikesService);
  const exportsHandler = new ExportsHandler(playlistsService, producerService);

  // Daftar route
  server.route(routes({
    usersHandler,
    authenticationsHandler,
    albumsHandler,
    songsHandler,
    playlistsHandler,
    collaborationsHandler,
    albumLikesHandler,
    exportsHandler
  }));

  // Static file serving untuk /uploads/*
  server.route({
    method: 'GET',
    path: '/uploads/{param*}',
    handler: {
      directory: {
        path: path.resolve(config.app.uploadDir),
        listing: false,
        index: false
      }
    }
  });

  // Formatter error global
  server.ext('onPreResponse', (request, h) => {
    const { response } = request;

    if (response instanceof Error) {
      // Error 4xx yang dikendalikan
      if (response instanceof ClientError) {
        const res = h.response({ status: 'fail', message: response.message });
        res.code(response.statusCode || 400);
        return res;
      }

      // Error Boom dari Hapi
      if (response.isBoom) {
        const res = h.response({ status: 'fail', message: response.message });
        res.code(response.output.statusCode);
        return res;
      }

      // Error lain (5xx)
      if (!response.isServer) return h.continue;

      console.error('[SERVER ERROR]', response);
      const res = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.'
      });
      res.code(500);
      return res;
    }
    return h.continue;
  });

  await server.start();
  console.log(`Server berjalan pada ${server.info.uri}`);
};

process.on('unhandledRejection', (err) => {
  console.error(err);
  process.exit(1);
});

init();