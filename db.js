const { MongoClient } = require('mongodb');
let connection;

async function diaries() {
  if (!process.env.MONGODB_URI) throw new Error('Missing database configuration');
  if (!connection) {
    const client = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 });
    connection = client.connect().catch(async (error) => {
      connection = undefined;
      await client.close().catch(() => {});
      throw error;
    });
  }
  return (await connection).db('diary').collection('entries');
}
module.exports = diaries;
