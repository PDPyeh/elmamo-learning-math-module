const mongoose = require('mongoose');
const { randomUUID } = require('crypto');

const ringkasanSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      default: () => randomUUID(),
    },
    modul_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    isi_ringkasan: {
      type: String,
      required: true,
      trim: true,
    },
    created_at: {
      type: String,
      default: () => new Date().toISOString(),
    },
  },
  { versionKey: false }
);

ringkasanSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('Ringkasan', ringkasanSchema);
