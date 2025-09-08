// backend/src/seed.js
const { readDb, writeDb, generateId } = require('./utils/db');
const { hashPassword } = require('./middleware/auth');

async function seed() {
  const db = await readDb();

  if (db.users.length === 0) {
    const admin = {
      id: generateId(),
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin',
      passwordHash: hashPassword('admin123'),
      createdAt: new Date().toISOString()
    };

    const instructor = {
      id: generateId(),
      name: 'Instructor One',
      email: 'instructor@example.com',
      role: 'instructor',
      passwordHash: hashPassword('teach123'),
      createdAt: new Date().toISOString()
    };

    const student = {
      id: generateId(),
      name: 'Student One',
      email: 'student@example.com',
      role: 'student',
      passwordHash: hashPassword('learn123'),
      createdAt: new Date().toISOString()
    };

    db.users.push(admin, instructor, student);
  }

  if (db.courses.length === 0) {
    const now = new Date().toISOString();
    const instructorId = db.users.find((u) => u.role === 'instructor')?.id || db.users[0].id;

    const courseA = {
      id: generateId(),
      title: 'Full-Stack Web Development Bootcamp',
      description: 'Learn React, Node.js, Express, and databases with hands-on projects.',
      price: 49.99,
      categories: ['development', 'web'],
      sections: [
        { title: 'Intro', lectures: ['Welcome', 'Environment Setup'] },
        { title: 'Backend', lectures: ['Express Basics', 'Routing', 'Persistence'] },
        { title: 'Frontend', lectures: ['React Basics', 'Hooks', 'State Management'] }
      ],
      instructorId,
      createdAt: now,
      updatedAt: now
    };

    const courseB = {
      id: generateId(),
      title: 'Data Analysis with Python',
      description: 'Pandas, NumPy, Matplotlib: analyze data and build insights.',
      price: 39.99,
      categories: ['data', 'python'],
      sections: [
        { title: 'Python Refresher', lectures: ['Syntax', 'Data Types'] },
        { title: 'Pandas', lectures: ['Series', 'DataFrames'] }
      ],
      instructorId,
      createdAt: now,
      updatedAt: now
    };

    db.courses.push(courseA, courseB);
  }

  await writeDb(db);
  console.log('Seed complete');
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});