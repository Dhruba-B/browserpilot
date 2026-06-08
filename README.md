# BrowserPilot AI

BrowserPilot AI is an AI-powered Chrome Extension that can read the current webpage, summarize it, chat with it, and persist conversation history for later continuation.

The project is structured as a local-first browser assistant. The Chrome extension extracts page content, the backend sends prompts to Ollama, and PostgreSQL stores conversations and messages.

## Current Capabilities

- Extract visible webpage text from the active Chrome tab.
- Summarize the current page.
- Chat with the current page using local Ollama models.
- Save each user message and assistant response in PostgreSQL.
- List previous conversations in the popup.
- Reopen a saved conversation and continue chatting.
- Preserve page URL and title for each conversation.

## Tech Stack

Frontend:

- React
- Vite
- MUI
- Chrome Extension Manifest V3
- Background service worker
- Content script messaging

Backend:

- Node.js
- Express
- ES Modules
- Zod validation
- PostgreSQL with `pg` Pool
- Repository/service/controller module structure
- Ollama
- `qwen2.5:3b`

Persistence:

- PostgreSQL conversations table
- PostgreSQL messages table
- UUID primary keys
- Chronological message retrieval
- Cascading message deletes when a conversation is removed

## Project Structure

```text
browserPilot/
|-- backend/
|   |-- src/
|   |   |-- app.js
|   |   |-- server.js
|   |   |-- config/
|   |   |   |-- env.js
|   |   |   `-- database.js
|   |   `-- modules/
|   |       |-- ai/
|   |       `-- conversation/
|   `-- package.json
|
|-- extension/
|   |-- public/
|   |   |-- manifest.json
|   |   |-- background.js
|   |   `-- content.js
|   |-- src/
|   |   `-- popup/
|   |       `-- Popup.jsx
|   `-- package.json
|
`-- infrastructure/
    `-- postgres/
        `-- schema.sql
```

## Runtime Flow

```text
Popup
-> Background Service Worker
-> Content Script
-> Active Webpage Text
-> Backend API
-> PostgreSQL conversation persistence
-> Ollama
-> Backend API
-> Popup
```

For chat:

```text
Question
-> Save user message
-> Ask Ollama
-> Save assistant response
-> Return answer and conversationId
```

## Important Backend APIs

Health check:

```http
GET /health
```

Summarize page:

```http
POST /api/ai/summarize
```

```json
{
  "content": "page text"
}
```

Chat with page:

```http
POST /api/ai/chat
```

```json
{
  "question": "What is this page about?",
  "content": "page text",
  "conversationId": "optional-existing-uuid",
  "pageUrl": "https://react.dev",
  "pageTitle": "React"
}
```

Response:

```json
{
  "conversationId": "uuid",
  "answer": "..."
}
```

Create conversation:

```http
POST /api/conversations
```

```json
{
  "pageUrl": "https://react.dev",
  "pageTitle": "React"
}
```

List conversations:

```http
GET /api/conversations
```

Get conversation history:

```http
GET /api/conversations/:id
```

Add a message directly:

```http
POST /api/conversations/:id/messages
```

```json
{
  "role": "user",
  "content": "Message text"
}
```

Supported message roles:

- `user`
- `assistant`
- `system`
- `tool`

## Database Setup

Create the database:

```bash
createdb browserpilot
```

Apply the schema:

```bash
psql -d browserpilot -f infrastructure/postgres/schema.sql
```

Required backend environment variables:

```env
PORT=5000
NODE_ENV=development

OLLAMA_MODEL=qwen2.5:3b
OLLAMA_BASE_URL=http://localhost:11434

DB_HOST=localhost
DB_PORT=5432
DB_NAME=browserpilot
DB_USER=postgres
DB_PASSWORD=postgres
```

## Ollama Setup

Install Ollama and pull the local model:

```bash
ollama pull qwen2.5:3b
```

Make sure Ollama is running at:

```text
http://localhost:11434
```

## Running Locally

Install backend dependencies:

```bash
cd backend
npm install
```

Start the backend:

```bash
npm run dev
```

Install extension dependencies:

```bash
cd extension
npm install
```

Build the extension:

```bash
npm run build
```

Load the Chrome extension:

1. Open `chrome://extensions`.
2. Enable Developer Mode.
3. Click Load unpacked.
4. Select `extension/dist`.

## Frontend Usage

In the popup:

- Use Summarize page to get a concise summary of the active tab.
- Use Raw content to preview extracted page text.
- Ask questions in the chat input.
- Continue asking follow-up questions in the same conversation.
- Use Previous chats to reopen saved conversations.
- Use the plus button to start a new conversation.
- Use the refresh button to reload conversation history.

## Important Implementation Pointers

- Backend route registration lives in `backend/src/app.js`.
- Database connection and reusable query helpers live in `backend/src/config/database.js`.
- AI endpoints live in `backend/src/modules/ai`.
- Conversation persistence lives in `backend/src/modules/conversation`.
- PostgreSQL DDL lives in `infrastructure/postgres/schema.sql`.
- Chrome extension background messaging lives in `extension/public/background.js`.
- Page text extraction lives in `extension/public/content.js`.
- Popup UI and conversation history integration live in `extension/src/popup/Popup.jsx`.

## Verification Commands

Backend import check:

```bash
node -e "import('./backend/src/app.js').then(() => console.log('app import ok'))"
```

Extension lint:

```bash
cd extension
npm run lint
```

Extension build:

```bash
cd extension
npm run build
```

## Roadmap

- Saved webpage records separate from conversations.
- Conversation search.
- pgvector embeddings.
- Retrieval-augmented generation.
- User memory.
- Tool execution history.
- Browser task automation.
- Multi-page research workflows.
