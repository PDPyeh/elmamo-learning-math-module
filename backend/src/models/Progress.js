const mongoose = require('mongoose');
const { randomUUID } = require('crypto');

const progressSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      default: () => randomUUID(),
    },
    siswa_id: {
      type: String,
      required: true,
      index: true,
    },
    modul_id: {
      type: String,
      required: true,
      index: true,
    },
    sudah_dibaca: {
      type: Boolean,
      default: false,
    },
    tanggal_baca: {
      type: String,
      default: null,
    },
  },
  { versionKey: false }
);

progressSchema.index({ siswa_id: 1, modul_id: 1 }, { unique: true });

progressSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('Progress', progressSchema);
