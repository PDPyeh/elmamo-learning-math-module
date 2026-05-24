const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const store = require('../data/store');

function canManageModule(user, moduleItem) {
  if (!user || !moduleItem) {
    return false;
  }

  return user.role === 'admin' || moduleItem.guru_id === user.id;
}

const listModules = asyncHandler(async (req, res) => {
  const modules = await store.listModules();
  res.json({ modules });
});

const getModuleById = asyncHandler(async (req, res) => {
  const moduleItem = await store.findModuleById(req.params.id);

  if (!moduleItem) {
    throw new HttpError(404, 'Modul tidak ditemukan');
  }

  const ringkasan = await store.findRingkasanByModuleId(moduleItem.id);

  res.json({
    module: moduleItem,
    ringkasan: ringkasan || null,
  });
});

const createModule = asyncHandler(async (req, res) => {
  const { judul, deskripsi, file_url, guru_id } = req.body;

  if (!judul || !file_url) {
    throw new HttpError(400, 'judul dan file_url wajib diisi');
  }

  const ownerId = req.user.role === 'admin' ? (guru_id || req.user.id) : req.user.id;

  const moduleItem = await store.createModule({
    judul: String(judul).trim(),
    deskripsi: String(deskripsi || '').trim(),
    file_url: String(file_url).trim(),
    guru_id: ownerId,
  });

  res.status(201).json({
    message: 'Modul berhasil dibuat',
    module: moduleItem,
  });
});

const updateModule = asyncHandler(async (req, res) => {
  const existingModule = await store.findModuleById(req.params.id);

  if (!existingModule) {
    throw new HttpError(404, 'Modul tidak ditemukan');
  }

  if (!canManageModule(req.user, existingModule)) {
    throw new HttpError(403, 'Tidak punya akses untuk mengubah modul ini');
  }

  const updatedModule = await store.updateModule(req.params.id, req.body);

  res.json({
    message: 'Modul berhasil diperbarui',
    module: updatedModule,
  });
});

const deleteModule = asyncHandler(async (req, res) => {
  const existingModule = await store.findModuleById(req.params.id);

  if (!existingModule) {
    throw new HttpError(404, 'Modul tidak ditemukan');
  }

  if (!canManageModule(req.user, existingModule)) {
    throw new HttpError(403, 'Tidak punya akses untuk menghapus modul ini');
  }

  await store.deleteModule(req.params.id);

  res.json({ message: 'Modul berhasil dihapus' });
});

module.exports = {
  listModules,
  getModuleById,
  createModule,
  updateModule,
  deleteModule,
};
