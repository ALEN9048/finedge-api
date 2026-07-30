const { v4: uuidv4 } = require('uuid');

/**
 * Plain data-shape factory for a User record.
 * Since we're persisting to JSON files rather than a real DB,
 * "model" here just means "shape + defaults", not an ORM class.
 */
function createUser({ name, email, passwordHash, preferences = {} }) {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    name,
    email,
    passwordHash,
    preferences: {
      currency: 'INR',
      ...preferences,
    },
    createdAt: now,
    updatedAt: now,
  };
}

// Never send the password hash back to clients.
function toPublicUser(user) {
  if (!user) return null;
  const { passwordHash, ...publicFields } = user;
  return publicFields;
}

module.exports = { createUser, toPublicUser };
