# Ask questions about a PDF

This StudyStack-related learning project indexes one local PDF and uses Gemini to answer questions about it. Express handles requests, pdf-parse extracts text and an in-memory store ranks overlapping chunks by cosine similarity. Restarting the server clears the index.

## Local setup

Use Node.js 22.12+ and npm. From the repository root run

```sh
cd Gen-AI/GenAI_Project
npm ci
npm test
cp -n .env.example .env
# Add GEMINI_API_KEY to .env and place course-syllabus.pdf here.
npm start
```

Use a non-sensitive PDF you can share with the provider. Text and questions leave your machine. Model availability depends on your Gemini account. Check the model identifiers in [vectorStore.js](Gen-AI/GenAI_Project/vectorStore.js) and [server.js](Gen-AI/GenAI_Project/server.js) before a live run.

## Try the API

Index the file before asking a question.

```sh
curl -X POST http://localhost:4000/api/index
curl http://localhost:4000/api/ask -H 'Content-Type: application/json' -d '{"question":"Which topics are covered?"}'
```

The [original learning notes](Gen-AI/GenAI_Project/readme.md) include proposed integrations beyond the two routes. Use the commands above for this checkout.
