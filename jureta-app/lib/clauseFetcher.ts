import OpenAI from 'openai';
import clauseList from "../src/data/clauseList.json";
import { Pinecone } from '@pinecone-database/pinecone';

type clauseKey = 'Employment' | 'NDA' | "Contractor" | 'Rental/Lease' | 'Sales/Procurement' | 'Intellectual Property' | 'Specialized Clauses';

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

const clausesIndex = pinecone.Index('clauses-index');

async function queryPineconeClauses(clauseName: string, queryVector: any) {

    let finalClause: any = "Error";

    const desiredClause = await clausesIndex.query({
        topK: 1,
        vector: queryVector,
        includeMetadata: true, 
        filter: { group: clauseName },
    });

    for (const match of desiredClause.matches) {
        console.log(match.score);
        
        finalClause = match?.metadata?.text;
    }

    return finalClause;
    
}

export async function fetchClauses(text: clauseKey, queryVector: any) {

    const clauseNames = clauseList[text];
    let clauses: any[] = [];

    for (const clause of clauseNames) {
        const fetched = await queryPineconeClauses(text, queryVector);

        if (typeof fetched === "string") {
            clauses.push(fetched);
        } else {
            console.warn('Fetched clause was not TEXT!!!');
            console.log(fetched);
        }
        
    }

    return { clauses, clauseNames };
}