require('dotenv').config({ path: `${__dirname}/../.env.local` });

const { Pinecone } = require('@pinecone-database/pinecone');

console.log("API Key loaded:", process.env.PINECONE_API_KEY ? "✅" : "❌");

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });


const clausesIndex = pinecone.Index('clauses-index');

async function main() {
  const stats = await clausesIndex.describeIndexStats();
  console.log("Total vectors:", stats);
}

main().catch(err => console.error);