import { v4 as uuidv4 } from "uuid";
import { query, withTransaction } from "../../config/database.js";

const mapConversation = (row) => ({
    id: row.id,
    pageUrl: row.page_url,
    pageTitle: row.page_title,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
});

const mapMessage = (row) => ({
    id: row.id,
    conversationId: row.conversation_id,
    role: row.role,
    content: row.content,
    createdAt: row.created_at,
});

class ConversationRepository {
    async createConversation({ pageUrl, pageTitle }) {
        const id = uuidv4();

        const result = await query(
            `
                INSERT INTO conversations (
                    id,
                    page_url,
                    page_title
                )
                VALUES ($1, $2, $3)
                RETURNING *
            `,
            [
                id,
                pageUrl,
                pageTitle || null,
            ],
        );

        return mapConversation(result.rows[0]);
    }

    async findConversationById(id) {
        const result = await query(
            `
                SELECT *
                FROM conversations
                WHERE id = $1
            `,
            [id],
        );

        if (!result.rows[0]) {
            return null;
        }

        return mapConversation(result.rows[0]);
    }

    async listConversations() {
        const result = await query(
            `
                SELECT
                    id,
                    page_url,
                    page_title,
                    created_at,
                    updated_at
                FROM conversations
                ORDER BY created_at DESC
            `,
        );

        return result.rows.map(mapConversation);
    }

    async listMessagesByConversationId(conversationId) {
        const result = await query(
            `
                SELECT *
                FROM messages
                WHERE conversation_id = $1
                ORDER BY created_at ASC
            `,
            [conversationId],
        );

        return result.rows.map(mapMessage);
    }

    async addMessage({ conversationId, role, content }) {
        return withTransaction(async (client) => {
            const id = uuidv4();

            const result = await client.query(
                `
                    INSERT INTO messages (
                        id,
                        conversation_id,
                        role,
                        content
                    )
                    VALUES ($1, $2, $3, $4)
                    RETURNING *
                `,
                [
                    id,
                    conversationId,
                    role,
                    content,
                ],
            );

            await client.query(
                `
                    UPDATE conversations
                    SET updated_at = NOW()
                    WHERE id = $1
                `,
                [conversationId],
            );

            return mapMessage(result.rows[0]);
        });
    }
}

export default new ConversationRepository();
