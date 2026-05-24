const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const store = require('../data/store');

function signToken(user) {
  return jwt.sign(
    { id: user.id, nama: user.nama, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: '7d' }
  );
}

const register = asyncHandler(async (req, res) => {
  const { nama, email, password, role } = req.body;

  if (!nama || !email || !password) {
    throw new HttpError(400, 'nama, email, dan password wajib diisi');
  }

  if (password.length < 6) {
    throw new HttpError(400, 'password minimal 6 karakter');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingUser = await store.findUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new HttpError(409, 'Email sudah terdaftar');
  }

  const allowedRole = role === 'guru' ? 'guru' : 'siswa';
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await store.createUser({
    nama: String(nama).trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: allowedRole,
  });

  const token = signToken(user);

  res.status(201).json({
    message: 'Registrasi berhasil',
    token,
    user: store.sanitizeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new HttpError(400, 'email dan password wajib diisi');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await store.findUserByEmail(normalizedEmail);

  if (!user) {
    throw new HttpError(401, 'Email atau password salah');
  }

  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    throw new HttpError(401, 'Email atau password salah');
  }

  res.json({
    message: 'Login berhasil',
    token: signToken(user),
    user: store.sanitizeUser(user),
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

module.exports = {
  register,
  login,
  me,
};
