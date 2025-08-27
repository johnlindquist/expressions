// To run this code you need to install the following dependencies:
// npm install @google/genai mime
// npm install -D @types/node

import {
    GoogleGenAI,
} from '@google/genai';
import mime from 'mime';
import { readFile, writeFile } from 'fs/promises';

console.log('🚀 Starting AI image expression generation script...');
console.log('📁 Reading image file: ./ai-dev.jpg');

const buffer = await readFile('./ai-dev.jpg')
const data = buffer.toString('base64')

console.log(`✅ Image loaded successfully. Size: ${buffer.length} bytes`);
console.log(`🔄 Converting to base64: ${data.length} characters`);

console.log('🔑 Initializing Google GenAI client...');
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

console.log('⚙️  Configuring response modalities...');
const config = {
    responseModalities: [
        'IMAGE',
        'TEXT',
    ],
};
const model = 'gemini-2.5-flash-image-preview';
console.log(`🤖 Using model: ${model}`);

const expressions = [
    'expression: joy, wide smile, sparkling eyes, raised eyebrows',
    'expression: sadness, downcast eyes, furrowed brows, slight frown',
    'expression: anger, narrowed eyes, clenched jaw, furrowed brows',
    'expression: fear, wide eyes, raised eyebrows, open mouth, tense expression',
    'expression: surprise, wide eyes, raised eyebrows, open mouth, shocked expression',
    'expression: disgust, wrinkled nose, narrowed eyes, curled upper lip',
    'expression: contempt, one raised eyebrow, slight smirk, sideways glance',
    'expression: love, soft eyes, gentle smile, relaxed facial muscles',
    'expression: confusion, furrowed brows, tilted head, puzzled expression',
    'expression: excitement, wide smile, bright eyes, flushed cheeks, energetic expression'
];
console.log(`🎭 Processing ${expressions.length} expressions: ${expressions.map(exp => exp.split(':')[1]?.split(',')[0]?.trim() || 'unknown').join(', ')}`);

// Process each expression
let globalFileIndex = 0;
let globalImageCount = 0;
let globalTextChunks = 0;
let globalChunkCount = 0;
let failedExpressions: { index: number; expression: string; emotion: string; error: string }[] = [];

for (let expressionIndex = 0; expressionIndex < expressions.length; expressionIndex++) {
    const currentExpression = expressions[expressionIndex];
    if (!currentExpression) {
        console.log(`⚠️  Skipping expression at index ${expressionIndex} - undefined value`);
        continue;
    }
    const emotion = currentExpression.split(':')[1]?.split(',')[0]?.trim() || 'unknown';

    try {
        console.log(`\n🎭 Processing expression ${expressionIndex + 1}/${expressions.length}: ${emotion}`);
        console.log(`💬 Current prompt: "${currentExpression}"`);

        console.log('📦 Preparing request contents...');
        const contents = [
            {
                role: 'user',
                parts: [
                    {
                        inlineData: {
                            data,
                            mimeType: `image/jpeg`,
                        },
                    },
                    {
                        text: currentExpression,
                    },
                ],
            }
        ];
        console.log(`📤 Request contains ${contents[0]?.parts?.length || 0} parts: image + text`);

        console.log('🌐 Sending request to Google GenAI...');
        const response = await ai.models.generateContentStream({
            model,
            config,
            contents,
        });

        console.log('📡 Response stream initialized. Waiting for chunks...');
        let chunkCount = 0;
        let imageCount = 0;
        let textChunks = 0;

        for await (const chunk of response) {
            chunkCount++;
            globalChunkCount++;
            console.log(`📦 Processing chunk #${chunkCount} (global: #${globalChunkCount})...`);

            const candidate = chunk.candidates?.[0];
            const parts = candidate?.content?.parts;

            if (!parts?.length) {
                console.log(`   ⏭️  Skipping chunk - no parts found`);
                continue;
            }

            console.log(`   🔍 Found ${parts.length} part(s) in this chunk`);

            const firstPart = parts[0] as { inlineData?: { data?: string; mimeType?: string } };

            if (firstPart.inlineData) {
                imageCount++;
                globalImageCount++;
                const now = new Date();
                const formattedDate = now.toISOString().replace(/[:.]/g, '-').slice(0, 19); // e.g. 2024-06-07T12-34-56
                const fileName = `${formattedDate}_expression_${globalFileIndex++}`;
                const mimeType = firstPart.inlineData.mimeType || 'unknown';
                const fileExtension = mime.getExtension(mimeType) || 'bin';
                const dataLength = firstPart.inlineData.data?.length || 0;

                console.log(`   🖼️  Processing image #${imageCount} (global: #${globalImageCount}):`);
                console.log(`      📄 MIME type: ${mimeType}`);
                console.log(`      📏 Data length: ${dataLength} characters`);
                console.log(`      💾 Saving as: ${fileName}.${fileExtension}`);

                const buffer = Buffer.from(firstPart.inlineData.data || '', 'base64');
                await writeFile(`${fileName}.${fileExtension}`, buffer);
                console.log(`      ✅ Image saved successfully: ${fileName}.${fileExtension} (${buffer.length} bytes)`);
            }
            else {
                textChunks++;
                globalTextChunks++;
                const textContent = chunk.text ?? '';
                console.log(`   📝 Processing text chunk #${textChunks} (global: #${globalTextChunks}):`);
                console.log(`      💬 Content: "${textContent}"`);
                console.log(`      📏 Length: ${textContent.length} characters`);
            }

            // Log chunk metadata
            console.log(`   📊 Chunk metadata:`);
            console.log(`      🔢 Candidates count: ${chunk.candidates?.length || 0}`);
            console.log(`      📂 Parts count: ${parts?.length || 0}`);
            console.log(`      🏷️  Finish reason: ${candidate?.finishReason || 'unknown'}`);
            console.log('');
        }

        console.log(`🏁 Expression "${emotion}" processing complete!`);
        console.log(`📊 Expression statistics:`);
        console.log(`   📦 Chunks processed: ${chunkCount}`);
        console.log(`   🖼️  Images generated: ${imageCount}`);
        console.log(`   📝 Text chunks: ${textChunks}`);

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.log(`❌ Expression "${emotion}" failed: ${errorMessage}`);

        failedExpressions.push({
            index: expressionIndex,
            expression: currentExpression,
            emotion,
            error: errorMessage
        });

        // Continue with next expression instead of crashing
    }

    // Add a small delay between requests to be respectful to the API
    if (expressionIndex < expressions.length - 1) {
        console.log('⏱️  Waiting 2 seconds before next expression...');
        await new Promise(resolve => setTimeout(resolve, 2000));
    }
}

console.log('\n🎉 Expression processing complete!');
console.log(`📊 Global final statistics:`);
console.log(`   🎭 Expressions processed: ${expressions.length}`);
console.log(`   ✅ Successful expressions: ${expressions.length - failedExpressions.length}`);
console.log(`   ❌ Failed expressions: ${failedExpressions.length}`);
console.log(`   📦 Total chunks processed: ${globalChunkCount}`);
console.log(`   🖼️  Total images generated: ${globalImageCount}`);
console.log(`   📝 Total text chunks: ${globalTextChunks}`);
console.log(`   💾 Total files saved: ${globalFileIndex}`);

if (failedExpressions.length > 0) {
    console.log('\n📋 Failed Expressions Report:');
    console.log('═'.repeat(80));
    failedExpressions.forEach((failure, idx) => {
        console.log(`${idx + 1}. Expression #${failure.index + 1} (${failure.emotion})`);
        console.log(`   Prompt: "${failure.expression}"`);
        console.log(`   Error: ${failure.error}`);
        console.log('');
    });
    console.log('═'.repeat(80));
    console.log('💡 You can retry these expressions later by copying the prompts above.');
} else {
    console.log('\n🎊 All expressions completed successfully! No failures to report.');
}

console.log('✨ Script execution finished successfully!');
