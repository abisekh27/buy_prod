const prisma = require('../config/prisma');

/**
 * Create a new address for a user
 */
const createAddress = async (userId, addressData, tx = prisma) => {
  return tx.addresses.create({
    data: {
      user_id: Number(userId),
      address: addressData.address,
      city: addressData.city,
      state: addressData.state || null,
      pincode: String(addressData.pincode),
    },
  });
};

/**
 * Find address by ID
 */
const getAddressById = async (id, tx = prisma) => {
  return tx.addresses.findUnique({
    where: { id: Number(id) },
  });
};

/**
 * Get all addresses for a user
 */
const getAddressesByUserId = async (userId, tx = prisma) => {
  return tx.addresses.findMany({
    where: { user_id: Number(userId) },
    orderBy: { created_at: 'desc' },
  });
};

module.exports = {
  createAddress,
  getAddressById,
  getAddressesByUserId,
};
