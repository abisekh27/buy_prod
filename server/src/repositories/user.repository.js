const prisma = require('../config/prisma');

/**
 * Get user by ID
 */
const getUserById = async (id) => {
  return prisma.users.findUnique({
    where: { id: Number(id) },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      created_at: true,
    },
  });
};

/**
 * Get user by email (including password for authentication)
 */
const getUserByEmail = async (email) => {
  return prisma.users.findUnique({
    where: { email },
  });
};

module.exports = {
  getUserById,
  getUserByEmail,
};
