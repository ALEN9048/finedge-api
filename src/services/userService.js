const bcrypt = require('bcryptjs');
const FileStore = require('../utils/fileStore');
const { createUser, toPublicUser } = require('../models/userModel');
const { ConflictError, NotFoundError, UnauthorizedError } = require('../utils/errors');
const { signToken } = require('../middleware/auth');

const userStore = new FileStore('users.json');
const SALT_ROUNDS = 10;

async function registerUser({ name, email, password, preferences }) {
  const existing = await userStore.findOne((u) => u.email === email);
  if (existing) {
    throw new ConflictError('A user with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = createUser({ name, email, passwordHash, preferences });
  await userStore.insert(user);

  const token = signToken({ sub: user.id, email: user.email });
  return { user: toPublicUser(user), token };
}

async function loginUser({ email, password }) {
  const user = await userStore.findOne((u) => u.email === email);
  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError('Invalid email or password');
  }
  const token = signToken({ sub: user.id, email: user.email });
  return { user: toPublicUser(user), token };
}

async function getUserById(id) {
  const user = await userStore.findOne((u) => u.id === id);
  if (!user) throw new NotFoundError('User not found');
  return toPublicUser(user);
}

async function listUsers() {
  const users = await userStore.readAll();
  return users.map(toPublicUser);
}

module.exports = { registerUser, loginUser, getUserById, listUsers };
