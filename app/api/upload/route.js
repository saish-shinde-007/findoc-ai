import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import PDFParser from 'pdf2json';
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StructuredOutputParser } from "langchain/output_parsers";
import { HumanMessage } from "@langchain/core/messages";
import { z } from "zod";

// Define the schema using Zod
const schema = z.object({
    summary: z.string().describe("a brief summary of the document's key points"),
    payment_due_date: z.string().nullable().describe("the payment due date of the invoice, if present (e.g., 'YYYY-MM-DD')"),
    total_amount_due: z.string().describe("the total amount due, if present (e.g., '$1,234.56')"),
    vendor_name: z.string().optional().describe("the name of the vendor or company that sent the invoice"),
});

// Create the parser from the Zod schema
const parser = StructuredOutputParser.fromZodSchema(schema);

const formatInstructions = parser.getFormatInstructions();

export async function POST(request) {
    try {
        const formData = await request.formData();
        const file = formData.get('document');
        const userId = formData.get('userId');

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        if (!userId) {
            return NextResponse.json({ error: 'User ID is missing.' }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const pdfParser = new PDFParser();

        let extractedText = '';
        await new Promise((resolve, reject) => {
            pdfParser.on("pdfParser_dataReady", pdfData => {
                pdfData.Pages.forEach(page => {
                    page.Texts.forEach(text => {
                        extractedText += decodeURIComponent(text.R[0].T);
                    });
                });
                resolve();
            });
            pdfParser.on("pdfParser_dataError", errData => {
                reject(new Error(errData.parserError));
            });
            pdfParser.parseBuffer(buffer);
        });

        if (extractedText.length === 0) {
            return NextResponse.json({ error: 'No text could be extracted from the document.' }, { status: 400 });
        }

        const model = new ChatGoogleGenerativeAI({
            model: "gemini-1.5-flash",
            apiKey: process.env.GOOGLE_API_KEY,
        });

        const prompt = new PromptTemplate({
            template: `You are an expert financial analyst. Analyze the following financial document text and extract the key information.
            Document Text:
            "{document_text}"
            {format_instructions}`,
            inputVariables: ["document_text"],
            partialVariables: { format_instructions: formatInstructions },
        });

        const formattedPrompt = await prompt.format({ document_text: extractedText });
        const result = await model.invoke([new HumanMessage({ content: formattedPrompt })]);
        const cleanedContent = result.content.replace(/```json\n|```/g, '').trim();
        const llmOutput = await parser.parse(cleanedContent);

        // Create a server client using the Service Role Key
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL,
            process.env.SUPABASE_SERVICE_ROLE_KEY
        );

        // Save the LLM's output to the Supabase table
        const { error } = await supabase
            .from('analyzed_documents')
            .insert({
                user_id: userId,
                vendor_name: llmOutput.vendor_name,
                payment_due_date: llmOutput.payment_due_date,
                total_amount_due: llmOutput.total_amount_due, // Insert the string directly
                summary: llmOutput.summary,
                document_name: file.name,
            });

        if (error) {
            throw new Error(error.message);
        }

        return NextResponse.json({
            message: 'File uploaded and analyzed successfully!',
            llmOutput,
        });

    } catch (error) {
        console.error('Error processing upload:', error);
        return NextResponse.json({ error: 'Failed to process file upload: ' + error.message }, { status: 500 });
    }
}
