const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('./database');

async function seed() {
  console.log('🌱 Seeding database...');

  // Clear existing
  db.set('users', []).write();
  db.set('tasks', []).write();

  const adminPass = await bcrypt.hash('admin123', 12);
  const userPass = await bcrypt.hash('user123', 12);

  const adminId = uuidv4();
  const userId = uuidv4();

  db.get('users').push(
    { id: adminId, name: 'Admin User', email: 'admin@primetrade.ai', password: adminPass, role: 'admin', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: userId, name: 'Demo User', email: 'user@primetrade.ai', password: userPass, role: 'user', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  ).write();

  const tasks = [
    { title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated deployment', priority: 'high', status: 'in_progress', userId: adminId },
    { title: 'Write API documentation', description: 'Complete Swagger docs for all endpoints', priority: 'medium', status: 'todo', userId: adminId },
    { title: 'Review pull requests', description: 'Review and merge pending PRs', priority: 'high', status: 'done', userId: userId },
    { title: 'Update dependencies', description: 'Audit and update npm packages', priority: 'low', status: 'todo', userId: userId },
    { title: 'Add Redis caching', description: 'Cache frequently accessed endpoints with Redis', priority: 'medium', status: 'todo', userId: adminId },
  ];

  tasks.forEach(t => db.get('tasks').push({
    id: uuidv4(), ...t, createdBy: t.userId === adminId ? 'Admin User' : 'Demo User',
    dueDate: new Date(Date.now() + 7 * 24 * 3600000).toISOString().split('T')[0],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
  }).write());

  console.log('✅ Seed complete!');
  console.log('   Admin: admin@primetrade.ai / admin123');
  console.log('   User:  user@primetrade.ai  / user123');
}

seed().catch(console.error);
