
/**
 * Generates an image by calling the Netlify function.
 * @param prompt The text prompt for the image.
 * @returns A base64-encoded data URL of the generated image.
 */
export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await fetch('/.netlify/functions/image', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt }),
        });

        const data = await response.json();

        if (!response.ok) {
            // Use the error message from the function's response, or a default
            const errorMessage = data.error || `Failed to generate image. Status: ${response.status}`;
            throw new Error(errorMessage);
        }

        if (data.imageUrl) {
            return data.imageUrl;
        } else {
            throw new Error('Received an unexpected response from the image generation service.');
        }

    } catch (error) {
        console.error("Error in generateImage service:", error);
        // Re-throw the specific error message to be displayed to the user
        if (error instanceof Error) {
            throw error;
        }
        // Generic fallback error
        throw new Error("Sorry, there was a problem generating the image. Please try again later.");
    }
};
