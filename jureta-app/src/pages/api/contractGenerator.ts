import { NextApiRequest, NextApiResponse } from 'next';
import { Pinecone } from '@pinecone-database/pinecone';
import { fetchClauses } from '@lib/clauseFetcher';
import prompts from '../../data/prompts.json';
import OpenAI from 'openai';

let GPT_MODEL = 'gpt-5-mini';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });

const contractsIndex = pinecone.Index('contracts-index');
const noticesIndex = pinecone.Index('notices-index');
const miscIndex = pinecone.Index('miscellaneous-index');

// mapping:
/* 
    -> upload train-template (contract templates to Pinecone)
    -> Get the type of contract the user wants to generate from the prompt
    -> find a similar type of contract from train-templates
    -> pass each clause from the selected train-template into the vector db to identify the clause
    -> 2FA the clause by passing it to gpt as well [****] (Later but need to do!!)
    -> determine all the clauses in that specific contract
    -> fetch clauses from the vector db for each clause identified
    -> customize the clause as necessary
    -> use template as a format
    -> build contract using the clauses and template
*/

async function queryPinecone(query: any) {

    const queryText = `
        Contract Type: ${query.contractType}
        Title: ${query.title}
        Parties: ${query.parties.join(", ")}
        Created: ${query.createdAt}
        Validity: ${query.validityDate}
    `;
    //console.log(queryText);
    const queryTextExpl = "Generate a NDA contract between employer and employee about IP rights and software development";

    const embeddingsReponse = await openai.embeddings.create({
        model: "text-embedding-3-large",
        input: (queryText + queryTextExpl)
    });

    const queryVector = embeddingsReponse.data[0].embedding;

    const documentType = "Employment" // CHANGE!!
    const outputModel = fetchClauses(documentType, queryVector);

    return outputModel; // change this 0
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    
    const body = req.body;

    const queriedInfo = await queryPinecone(body);
    console.log(queriedInfo);

    // what to do next: updater queiredInfo with output model, get gpt to fill in missing stuff and build the contract clause by clause using ai.

    if (!queriedInfo) {
        return res.status(400).json({ error: 'No Queried data' });
    } else {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: GPT_MODEL,
                messages: [
                    {
                        role: "system",
                        content: prompts[0]["Contract Instructions Prompt"],
                    },
                    {
                        role: "system",
                        content: queriedInfo.metadata?.text || "Unable to fetch document content. Whatever the user says reply with 'Cannot fetch accurate data at this time, try again later'"
                    },
                    { 
                        role: "user",
                        content: JSON.stringify(body)
                    }
                ],
            })
        })

        if (!response.ok) {
            console.log(await response.text());
            throw new Error('Failed to fetch from OpenAI');
        }

        const data = await response.json();
        console.log(data.choices[0]?.message?.content);
        return res.status(200).json({ message: data.choices[0]?.message?.content || 'No Content' });
    }
}