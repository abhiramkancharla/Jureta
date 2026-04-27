
require('dotenv').config({ path: `${__dirname}/../.env.local` });
const { Pinecone } = require("@pinecone-database/pinecone");

console.log("API Key loaded:", process.env.PINECONE_API_KEY ? "✅" : "❌");

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

async function main() {
    await pinecone.deleteIndex("contracts-index");
}

main().catch(console.error);