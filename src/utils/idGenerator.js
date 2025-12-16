const { nanoid } = require('nanoid');

// Generator ID dengan prefix berbeda per entitas (memudahkan penelusuran di log/DB)
const generateUserId = () => `user-${nanoid(12)}`;
const generateAlbumId = () => `album-${nanoid(16)}`;
const generateSongId = () => `song-${nanoid(16)}`;
const generatePlaylistId = () => `playlist-${nanoid(16)}`;
const generateCollabId = () => `collab-${nanoid(12)}`;
const generateActivityId = () => `activity-${nanoid(12)}`;
const generateLikeId = () => `like-${nanoid(12)}`;

module.exports = {
  generateUserId,
  generateAlbumId,
  generateSongId,
  generatePlaylistId,
  generateCollabId,
  generateActivityId,
  generateLikeId
};