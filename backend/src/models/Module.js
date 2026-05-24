const mongoose = require('mongoose');
const { randomUUID } = require('crypto');

const moduleSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      default: () => randomUUID(),
    },
    judul: {
      type: String,
      required: true,
      trim: true,
    },
    deskripsi: {
      type: String,
      default: '',
      trim: true,
    },
    file_url: {
      type: String,
      required: true,
      trim: true,
    },
    guru_id: {
      type: String,
      required: true,
      index: true,
    },
    created_at: {
      type: String,
      default: () => new Date().toISOString(),
    },
    updated_at: {
      type: String,
      default: () => new Date().toISOString(),
    },
  },
  { versionKey: false }
);

moduleSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('Module', moduleSchema);
