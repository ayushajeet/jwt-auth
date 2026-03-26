// Simple in-memory "database" - in production use MongoDB/PostgreSQL
const users = [];
let idCounter = 1;

const UserModel = {
  create: (userData) => {
    const user = { id: idCounter++, ...userData, createdAt: new Date() };
    users.push(user);
    return user;
  },
  findByEmail: (email) => users.find(u => u.email === email),
  findById: (id) => users.find(u => u.id === id),
  getAll: () => users.map(({ password, ...rest }) => rest),
};

module.exports = UserModel;
