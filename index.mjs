import fs from 'fs/promises';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { SupabaseVectorStore } from '@langchain/community/vectorstores/supabase';
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

dotenv.config();

try {
    const text = await fs.readFile('data.txt', 'utf-8');
    
    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 50,
        separators: ['\n\n', '\n', ' ', ''] // default setting
    });

    const output = await splitter.createDocuments([text]);

    const supabaseApiKey = process.env.SUPABASE_API_KEY;
    const supabaseUrl = process.env.SUPABASE_URL;
    const geminiApiKey = process.env.GEMINI_API_KEY;

    const client = createClient(supabaseUrl, supabaseApiKey);

    await SupabaseVectorStore.fromDocuments(
        output,
        new GoogleGenerativeAIEmbeddings({ apiKey: geminiApiKey }),
        { client,
          tableName: 'documents'  // Ensure this table exists in your Supabase database  
         }
    );
    
} catch (err) {
    console.error(err); 
}