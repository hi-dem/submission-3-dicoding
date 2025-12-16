const fs = require('fs');
const path = require('path');
const { promisify } = require('util');
const mkdirp = promisify(fs.mkdir);
const config = require('../utils/config');

class StorageService {
  constructor() {
    this._baseDir = config.app.uploadDir;
  }

  // Simpan file ke disk dan kembalikan URL publik
  async writeFile(file, filename) {
    await mkdirp(this._baseDir, { recursive: true });

    const safeName = `${Date.now()}-${filename}`;
    const filePath = path.join(this._baseDir, safeName);

    await fs.promises.writeFile(filePath, file);

    const publicUrl = `${config.app.publicUrl}/uploads/${safeName}`;
    return { filePath, fileUrl: publicUrl };
  }
}

module.exports = StorageService;