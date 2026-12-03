import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';

const databasePath = process.env.DATABASE_PATH ?? 'mydatabase.db';
const database = new Database(databasePath);
const tableNames = ['user', 'association', 'role', 'minute'];
const tableCounts = tableNames.map((tableName) => database
  .prepare(`select count(*) as count from ${tableName}`)
  .get().count);
if (tableCounts.some((count) => count !== 0)) {
  database.close();
  throw new Error('The development test database must not contain project data.');
}

const password = 'dev_test_password';
const hash = await bcrypt.hash(password, 10);
database.prepare(
  'insert into user (id, lastname, firstname, age, password) values (?, ?, ?, ?, ?)',
).run(0, 'Test', 'Bootstrap', 30, hash);
database.close();
process.stdout.write('Development test account created with username 0 and password dev_test_password.\n');
