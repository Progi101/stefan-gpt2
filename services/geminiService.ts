
import { Message, SearchResultContent } from '../types';

// Helper function to handle fetch requests to Netlify functions
async function callApi<T>(endpoint: string, body: object): Promise<T> {
    try {
        const response = await fetch(`/.netlify/functions/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const data = await response.json();

        if (!response.ok) {
            // Use the error message from the function's response, or a default
            const errorMessage = data.error || `Request failed with status ${response.status}`;
            throw new Error(errorMessage);
        }

        return data;
    } catch (error) {
        console.error(`Error calling /netlify/functions/${endpoint}:`, error);
        // Re-throw the error to be caught by the calling component
        throw error;
    }
}

/**
 * Generates a chat response by calling the Netlify function.
 * @param messages The full message history of the chat session.
 * @returns The AI's text response.
 */
export const generateChatResponse = async (messages: Message[]): Promise<string> => {
    try {
        const data = await callApi<{ text: string }>('chat', { messages });
        return data.text;
    } catch (error) {
        // Return a user-friendly error message from the caught error
        return error instanceof Error ? error.message : "An unknown error occurred.";
    }
};

/**
 * Generates a short title for a chat session by calling the Netlify function.
 * @param prompt The user's first message in the chat.
 * @returns A concise title.
 */
export const generateTitleForChat = async (prompt: string): Promise<string> => {
    try {
        const data = await callApi<{ title: string }>('title', { prompt });
        return data.title;
    } catch (error) {
        console.error("Error generating title:", error);
        return "New Chat"; // Fallback title
    }
};

/**
 * Performs a web search by calling the Netlify function and returns the result with citations.
 * @param prompt The user's search query.
 * @returns A SearchResultContent object.
 */
export const performWebSearch = async (prompt: string): Promise<SearchResultContent> => {
    try {
        const data = await callApi<SearchResultContent>('search', { prompt });
        return data;
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "The web search failed.";
        return {
            type: 'search',
            text: `Sorry, I couldn't complete the search. ${errorMessage}`,
            citations: [],
        };
    }
};