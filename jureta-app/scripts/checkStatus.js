require('dotenv').config({ path: `${__dirname}/../.env.local` });
const { Pinecone } = require("@pinecone-database/pinecone");

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

async function checkStats() {
  const index = pinecone.Index("contracts-index");

  const stats = await index.describeIndexStats();
  console.log(JSON.stringify(stats, null, 2));
}

checkStats().catch(console.error);
