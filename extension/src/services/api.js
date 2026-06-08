export const summarizePage = async (content) => {
    const response = await fetch(
        "http://localhost:5000/api/ai/summarize",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                content,
            }),
        }
    );

    if (!response.ok) {
        throw new Error("Failed to summarize page");
    }

    return response.json();
};