
require('dotenv').config({ path: `${__dirname}/../.env.local` });
const { Pinecone } = require("@pinecone-database/pinecone");

console.log("API Key loaded:", process.env.PINECONE_API_KEY ? "✅" : "❌");

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

async function main() {

    const indexName = "contracts-index";
    const clausesIndex = "clauses-index";
    const groups = ["notices", "miscellaneous", "counterparts", "force-majeure", "governing-law"];

    try {
        await pinecone.createIndex({
            name: "clauses-index",
            dimension: 3072,
            metric: "cosine",
            spec: {
                serverless: {
                    cloud: "aws",
                    region: "us-east-1",
                }
            }
        })
    } catch(err) {
        console.log(err);
    }

    console.log("Indexes created");
}

main().catch((error) => {
    console.error("Error creating index:", error);
})