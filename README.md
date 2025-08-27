# Expressions – AI-Generated Facial Emotions

Generate expressive variations of a base portrait using Google's Gemini image model. The script in `index.ts` streams image results and saves them to disk with timestamped filenames.

## Demo

Original input image:

<p align="center">
  <img src="./ai-dev.jpg" alt="Base input image" width="260" />
  <br/>
  <sub><em>Base image used as reference</em></sub>
  <br/><br/>
  <strong>Generated expressions</strong>
</p>

<p>
  <img src="./2025-08-27T17-56-41_expression_0.png" alt="Generated expression 0" width="220" />
  <img src="./2025-08-27T17-56-51_expression_1.png" alt="Generated expression 1" width="220" />
  <img src="./2025-08-27T17-59-56_expression_0.png" alt="Generated expression 2" width="220" />
  <img src="./2025-08-27T18-00-07_expression_1.png" alt="Generated expression 3" width="220" />
</p>
<p>
  <img src="./2025-08-27T18-00-17_expression_2.png" alt="Generated expression 4" width="220" />
  <img src="./2025-08-27T18-00-31_expression_3.png" alt="Generated expression 5" width="220" />
  <img src="./2025-08-27T18-00-42_expression_4.png" alt="Generated expression 6" width="220" />
  <img src="./2025-08-27T18-00-55_expression_5.png" alt="Generated expression 7" width="220" />
</p>
<p>
  <img src="./2025-08-27T18-01-07_expression_6.png" alt="Generated expression 8" width="220" />
  <img src="./2025-08-27T18-01-18_expression_7.png" alt="Generated expression 9" width="220" />
  <img src="./2025-08-27T18-01-30_expression_8.png" alt="Generated expression 10" width="220" />
  <img src="./2025-08-27T18-01-42_expression_9.png" alt="Generated expression 11" width="220" />
</p>

## How `index.ts` Works

- Dependencies: `@google/genai` for the Gemini API and `mime` for file extension lookup. Expects `GEMINI_API_KEY` in your environment.
- Load base image: reads `ai-dev.jpg`, encodes to base64, and sends it along with a text prompt.
- Model + config: uses `gemini-2.5-flash-image-preview` with `responseModalities` set to `IMAGE` and `TEXT` to receive streamed image and text parts.
- Prompts: iterates 10 emotion prompts (joy, sadness, anger, fear, surprise, disgust, contempt, love, confusion, excitement).
- Streaming: calls `generateContentStream`; for each chunk, if an image `inlineData` exists, decodes and saves it as `YYYY-MM-DDTHH-MM-SS_expression_<index>.<ext>`.
- Logging + stats: logs chunk metadata and maintains global counters; prints a summary at the end and a report for any failures.
- Rate limiting: waits 2 seconds between expressions to be polite to the API.

Key snippet (request payload):

```ts
const contents = [{
  role: 'user',
  parts: [
    { inlineData: { data, mimeType: 'image/jpeg' } },
    { text: currentExpression },
  ],
}];
```

## Run It

1) Install dependencies (Bun):

```bash
bun install
```

2) Set your API key (replace with your key):

```bash
export GEMINI_API_KEY=YOUR_KEY_HERE
```

3) Generate images:

```bash
bun run index.ts
```

Images will be saved to the project root with timestamped filenames like `2025-08-27T18-00-31_expression_3.png`.

---

This project was bootstrapped with `bun init` (Bun v1.2.9).
