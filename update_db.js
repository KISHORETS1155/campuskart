const { initDb } = require('./server/db.js');
const seedInitialData = require('./server/seedData.js');

console.log('Running seedInitialData to update database images...');
initDb().then(() => {
  return seedInitialData();
}).then(() => {
  console.log('Database image URLs updated to local paths.');
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
