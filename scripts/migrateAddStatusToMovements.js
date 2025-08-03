// Skrypt migracyjny: dodaje status: 'draft' do wszystkich dokumentów InventoryMovement bez tego pola
const mongoose = require('mongoose');
const { InventoryMovement } = require('../src/models/InventoryItem');
const dbConnect = require('../src/lib/mongodb');

(async () => {
  await dbConnect();
  const result = await InventoryMovement.updateMany(
    { status: { $exists: false } },
    { $set: { status: 'draft' } }
  );
  console.log(`Zaktualizowano ${result.modifiedCount || result.nModified} dokumentów.`);
  mongoose.connection.close();
})();
