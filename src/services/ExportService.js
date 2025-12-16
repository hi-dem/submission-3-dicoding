class ExportService {
  // Format JSON untuk dikirim sebagai lampiran
  formatPlaylistExport(playlist) {
    return JSON.stringify({ playlist }, null, 2);
  }
}

module.exports = ExportService;