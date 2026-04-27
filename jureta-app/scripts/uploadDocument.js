
require('dotenv').config({ path: `${__dirname}/../.env.local` });

const fs = require('fs');
const path = require('path');
const OpenAI = require('openai');
const { Pinecone } = require('@pinecone-database/pinecone');

// Initialize clients
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

const clausesIndex = pinecone.Index('clauses-index');
const contractsIndex = pinecone.Index('contracts-index');

async function uploadDocument(filepath, clauseType) {
    // 1. Read file
    const content = fs.readFileSync(filepath, 'utf-8');

    // 2. Create embedding
    const embedding = await openai.embeddings.create({
        model: "text-embedding-3-large",
        input: content
    });

    const fileName = `${clauseType}-${path.basename(filepath)}`;
    const vector = embedding.data[0].embedding;

    // 3. Upsert to Pinecone

    try {
        await clausesIndex.upsert([
            {
                id: fileName,
                values: vector,
                metadata: { type: "clause", title: fileName, text: content, group: clauseType }
            }
        ])
        console.log(`Just upserted a ${clauseType} from ${fileName} clause!`);
    } catch(err) {
        console.error("Upsert failed:", err);
    }


    
}

async function main() {
    const templatesDir = path.join(__dirname, "..", 'legal_documents');
    const noticesDir = path.join(__dirname, "..", 'legal_documents/clauses/notices');
    const counterpartsDir = path.join(__dirname, "..", 'legal_documents/clauses/counterparts');
    const forceMajeureDir = path.join(__dirname, "..", 'legal_documents/clauses/force-majeure');
    const governingLawDir = path.join(__dirname, "..", 'legal_documents/clauses/governing-law');
    const miscellaneousDir = path.join(__dirname, "..", 'legal_documents/clauses/miscellaneous');
    const nonCompetitionDir = path.join(__dirname, "..", 'legal_documents/clauses/non-competition');

    const nonCompetitionFiles = fs.readdirSync(nonCompetitionDir).filter(f => f.endsWith('.txt'));
    const miscellaneousFiles = fs.readdirSync(miscellaneousDir).filter(f => f.endsWith('.txt'));
    const counterpartsFiles = fs.readdirSync(counterpartsDir).filter(f => f.endsWith('.txt'));
    const governingLawFiles = fs.readdirSync(governingLawDir).filter(f => f.endsWith('.txt'));
    const forceMajeureFiles = fs.readdirSync(forceMajeureDir).filter(f => f.endsWith('.txt'));
    const templateFiles = fs.readdirSync(templatesDir).filter(f => f.endsWith('.txt'));
    const noticeFiles = fs.readdirSync(noticesDir).filter(f => f.endsWith('.txt'));

    const allNames = ["non-competition", "miscellaneous", "counterparts", "governing-law", "force-majeure", "notices"];
    const allDirs = [nonCompetitionDir, miscellaneousDir, counterpartsDir, governingLawDir, forceMajeureDir, noticesDir];
    const allFiles = [nonCompetitionFiles, miscellaneousFiles, counterpartsFiles, governingLawFiles, forceMajeureFiles, noticeFiles];

    let counter = 0;

   // for (const file of templateFiles) {
        //const filepath = path.join(templatesDir, file);
        //await uploadDocument(filepath, "contract");
        // Don't upload anymore templates yet (also its the wrong index for templates just use 'contracts' index)
   // }

   for (const fileGroup of allFiles) {
        for (const document of fileGroup) {
            const filepath = path.join(allDirs[counter], document);
            await uploadDocument(filepath, allNames[counter]);
        }
        counter++;
   }
}

main().catch(err => console.error);