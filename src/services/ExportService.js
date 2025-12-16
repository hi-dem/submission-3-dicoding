class ExportService {
  formatPlaylistExport(playlist) {
    return JSON.stringify({ playlist }, null, 2);
  }
}

module.exports = ExportService;