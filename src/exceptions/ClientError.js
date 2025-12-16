// Error khusus untuk kesalahan sisi klien (4xx)
class ClientError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'ClientError';
    this.statusCode = statusCode;
    this.isClientError = true; // penanda di handler global
  }
}

module.exports = ClientError;