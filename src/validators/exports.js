const Joi = require('joi');
const ClientError = require('../exceptions/ClientError');

// Validasi permintaan export (butuh targetEmail)
const schema = Joi.object({
  targetEmail: Joi.string().email().required()
});

const validateExportPayload = (payload) => {
  if (!payload || Object.keys(payload).length === 0) throw new ClientError('Payload tidak boleh kosong', 400);
  const { error } = schema.validate(payload, { abortEarly: true, errors: { wrap: { label: '' } } });
  if (error) throw new ClientError(error.details[0].message, 400);
};

module.exports = { validateExportPayload };