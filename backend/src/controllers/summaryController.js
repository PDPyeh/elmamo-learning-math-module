const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const store = require('../data/store');
const { generateSummaryText } = require('../services/geminiService');

const getSummary = asyncHandler(async (req, res) => {
  const moduleItem = await store.findModuleById(req.params.moduleId);

  if (!moduleItem) {
    throw new HttpError(404, 'Modul tidak ditemukan');
  }

  const ringkasan = await store.findRingkasanByModuleId(moduleItem.id);

  res.json({
    ringkasan: ringkasan || null,
  });
});

const upsertSummary = asyncHandler(async (req, res) => {
  const { isi_ringkasan } = req.body;
  const moduleItem = await store.findModuleById(req.params.moduleId);

  if (!moduleItem) {
    throw new HttpError(404, 'Modul tidak ditemukan');
  }

  if (!isi_ringkasan) {
    throw new HttpError(400, 'isi_ringkasan wajib diisi');
  }

  const ringkasan = await store.upsertRingkasan({
    modul_id: moduleItem.id,
    isi_ringkasan: String(isi_ringkasan).trim(),
  });

  res.json({
    message: 'Ringkasan berhasil disimpan',
    ringkasan,
  });
});

const generateSummary = asyncHandler(async (req, res) => {
  const moduleItem = await store.findModuleById(req.params.moduleId);

  if (!moduleItem) {
    throw new HttpError(404, 'Modul tidak ditemukan');
  }

  const summaryText = await generateSummaryText(moduleItem);
  const ringkasan = await store.upsertRingkasan({
    modul_id: moduleItem.id,
    isi_ringkasan: summaryText,
  });

  res.json({
    message: 'Ringkasan berhasil digenerate',
    ringkasan,
  });
});

module.exports = {
  getSummary,
  upsertSummary,
  generateSummary,
};
