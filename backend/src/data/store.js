const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');

const { connectDatabase } = require('../config/db');
const User = require('../models/User');
const Module = require('../models/Module');
const Ringkasan = require('../models/Ringkasan');
const Progress = require('../models/Progress');

function sanitizeUser(user) {
  if (!user) {
    return null;
  }

  const rawUser = typeof user.toJSON === 'function' ? user.toJSON() : user;
  const { password, ...safeUser } = rawUser;
  return safeUser;
}

async function ensureDatabase() {
  await connectDatabase();
  await seedDatabase();
}

async function seedDatabase() {
  const userCount = await User.countDocuments();

  if (userCount > 0) {
    return;
  }

  const now = new Date().toISOString();
  const passwordHash = await bcrypt.hash('password123', 10);

  const adminId = randomUUID();
  const guruId = randomUUID();
  const siswaId = randomUUID();
  const modulId = randomUUID();

  await User.insertMany([
    {
      id: adminId,
      nama: 'Admin ELMAMO',
      email: 'admin@elamamo.local',
      password: passwordHash,
      role: 'admin',
      created_at: now,
    },
    {
      id: guruId,
      nama: 'Guru Demo',
      email: 'guru@elamamo.local',
      password: passwordHash,
      role: 'guru',
      created_at: now,
    },
    {
      id: siswaId,
      nama: 'Siswa Demo',
      email: 'siswa@elamamo.local',
      password: passwordHash,
      role: 'siswa',
      created_at: now,
    },
  ]);

  await Module.create({
    id: modulId,
    judul: 'Pengenalan ELMAMO',
    deskripsi: 'Modul contoh untuk mengecek alur backend dan frontend Flutter.',
    file_url: 'https://example.com/modul-contoh.pdf',
    guru_id: guruId,
    created_at: now,
    updated_at: now,
  });

  await Ringkasan.create({
    id: randomUUID(),
    modul_id: modulId,
    isi_ringkasan: 'Ringkasan awal untuk modul contoh. Silakan regenerasi dari menu guru jika dibutuhkan.',
    created_at: now,
  });

  await Progress.create({
    id: randomUUID(),
    siswa_id: siswaId,
    modul_id: modulId,
    sudah_dibaca: true,
    tanggal_baca: now,
  });
}

async function findUserByEmail(email) {
  return User.findOne({ email: String(email).toLowerCase().trim() });
}

async function findUserById(id) {
  return User.findOne({ id });
}

async function createUser(userData) {
  return User.create({
    id: randomUUID(),
    created_at: new Date().toISOString(),
    ...userData,
  });
}

async function listUsers() {
  const users = await User.find().sort({ created_at: -1 });
  return users.map(sanitizeUser);
}

async function updateUserRole(id, role) {
  return User.findOneAndUpdate({ id }, { role }, { new: true });
}

async function deleteUser(id) {
  const user = await User.findOne({ id });

  if (!user) {
    return false;
  }

  const moduleIdsToRemove = await Module.find({ guru_id: id }).distinct('id');

  await User.deleteOne({ id });
  await Module.deleteMany({ guru_id: id });
  await Progress.deleteMany({ siswa_id: id });

  if (moduleIdsToRemove.length > 0) {
    await Ringkasan.deleteMany({ modul_id: { $in: moduleIdsToRemove } });
    await Progress.deleteMany({ modul_id: { $in: moduleIdsToRemove } });
  }

  return true;
}

async function listModules() {
  return Module.find().sort({ created_at: -1 });
}

async function findModuleById(id) {
  return Module.findOne({ id });
}

async function createModule(moduleData) {
  return Module.create({
    id: randomUUID(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...moduleData,
  });
}

async function updateModule(id, updates) {
  const payload = { updated_at: new Date().toISOString() };

  if (updates.judul !== undefined) {
    payload.judul = String(updates.judul).trim();
  }

  if (updates.deskripsi !== undefined) {
    payload.deskripsi = String(updates.deskripsi).trim();
  }

  if (updates.file_url !== undefined) {
    payload.file_url = String(updates.file_url).trim();
  }

  if (updates.guru_id !== undefined) {
    payload.guru_id = String(updates.guru_id).trim();
  }

  return Module.findOneAndUpdate({ id }, payload, { new: true });
}

async function deleteModule(id) {
  await Module.deleteOne({ id });
  await Ringkasan.deleteMany({ modul_id: id });
  await Progress.deleteMany({ modul_id: id });
}

async function findRingkasanByModuleId(modulId) {
  return Ringkasan.findOne({ modul_id: modulId });
}

async function upsertRingkasan({ modul_id, isi_ringkasan }) {
  const existing = await Ringkasan.findOne({ modul_id });

  if (existing) {
    existing.isi_ringkasan = isi_ringkasan;
    return existing.save();
  }

  return Ringkasan.create({
    id: randomUUID(),
    modul_id,
    isi_ringkasan,
    created_at: new Date().toISOString(),
  });
}

async function listAllProgress() {
  return Progress.find().sort({ tanggal_baca: -1 });
}

async function listProgressByUser(siswaId) {
  return Progress.find({ siswa_id: siswaId }).sort({ tanggal_baca: -1 });
}

async function recordProgress({ siswa_id, modul_id, sudah_dibaca }) {
  const now = new Date().toISOString();
  const existing = await Progress.findOne({ siswa_id, modul_id });

  if (existing) {
    existing.sudah_dibaca = sudah_dibaca;
    existing.tanggal_baca = sudah_dibaca ? now : existing.tanggal_baca;
    return existing.save();
  }

  return Progress.create({
    id: randomUUID(),
    siswa_id,
    modul_id,
    sudah_dibaca,
    tanggal_baca: sudah_dibaca ? now : null,
  });
}

async function markProgressRead(progressId, currentUser) {
  const progress = await Progress.findOne({ id: progressId });

  if (!progress) {
    return null;
  }

  if (currentUser.role !== 'admin' && progress.siswa_id !== currentUser.id) {
    return null;
  }

  progress.sudah_dibaca = true;
  progress.tanggal_baca = new Date().toISOString();
  await progress.save();
  return progress;
}

module.exports = {
  ensureDatabase,
  sanitizeUser,
  findUserByEmail,
  findUserById,
  createUser,
  listUsers,
  updateUserRole,
  deleteUser,
  listModules,
  findModuleById,
  createModule,
  updateModule,
  deleteModule,
  findRingkasanByModuleId,
  upsertRingkasan,
  listAllProgress,
  listProgressByUser,
  recordProgress,
  markProgressRead,
};