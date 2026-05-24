const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const store = require('../data/store');

const listProgress = asyncHandler(async (req, res) => {
  const items = req.user.role === 'admin'
    ? await store.listAllProgress()
    : await store.listProgressByUser(req.user.id);

  res.json({ progress: items });
});

const recordProgress = asyncHandler(async (req, res) => {
  const { modul_id, sudah_dibaca } = req.body;

  if (!modul_id) {
    throw new HttpError(400, 'modul_id wajib diisi');
  }

  const moduleItem = await store.findModuleById(modul_id);

  if (!moduleItem) {
    throw new HttpError(404, 'Modul tidak ditemukan');
  }

  const progress = await store.recordProgress({
    siswa_id: req.user.id,
    modul_id,
    sudah_dibaca: Boolean(sudah_dibaca),
  });

  res.status(201).json({
    message: 'Progres berhasil disimpan',
    progress,
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  const updatedProgress = await store.markProgressRead(req.params.id, req.user);

  if (!updatedProgress) {
    throw new HttpError(404, 'Progres tidak ditemukan');
  }

  res.json({
    message: 'Progres berhasil ditandai sudah dibaca',
    progress: updatedProgress,
  });
});

module.exports = {
  listProgress,
  recordProgress,
  markAsRead,
};
