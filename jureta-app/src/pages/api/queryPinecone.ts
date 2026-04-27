import { NextApiRequest, NextApiResponse } from 'next';
import { Pinecone } from '@pinecone-database/pinecone';
import OpenAI from 'openai';

// Initialize Pinecone and OpenAI clients
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

const index = pinecone.Index('contracts-index');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const query = req.query.q as string;
        if (!query) {
            return res.status(400).json({ message: 'Query parameter "q" is required' });
        }

        const embeddingResponse = await openai.embeddings.create({
            model: 'text-embedding-3-large',
            input: query,
        });

        const queryVector = embeddingResponse.data[0].embedding;

        const results = await index.query({
            vector: queryVector,
            topK: 5,
            includeMetadata: true
        });

        return res.status(200).json({
            query,
            matches: results.matches.map((m) => ({
                id: m.id,
                score: m.score,
                metadata: m.metadata
            }))
        });
    } catch(error: any) {
        console.error('Query error:', error);
        return res.status(500).json({ message: 'Error querying Pinecone', error: error.message });
    }

}