const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const store = require('../data/store');

const listUsers = asyncHandler(async (req, res) => {
  const users = await store.listUsers();
  res.json({ users });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await store.findUserById(req.params.id);

  if (!user) {
    throw new HttpError(404, 'User tidak ditemukan');
  }

  res.json({ user: store.sanitizeUser(user) });
});

const updateRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!['siswa', 'guru', 'admin'].includes(role)) {
    throw new HttpError(400, 'Role tidak valid');
  }

  const updatedUser = await store.updateUserRole(req.params.id, role);

  if (!updatedUser) {
    throw new HttpError(404, 'User tidak ditemukan');
  }

  res.json({
    message: 'Role user berhasil diubah',
    user: store.sanitizeUser(updatedUser),
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const deleted = await store.deleteUser(req.params.id);

  if (!deleted) {
    throw new HttpError(404, 'User tidak ditemukan');
  }

  res.json({ message: 'User berhasil dihapus' });
});

module.exports = {
  listUsers,
  getUserById,
  updateRole,
  deleteUser,
};
