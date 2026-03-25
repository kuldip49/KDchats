import "dotenv/config";

const getGeminiResponse = async (message) => {
    const apiKey = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const options = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            contents: [
                {
                    parts: [{ text: message }],
                },
            ],
        }),
    };

    try {
        const response = await fetch(url, options);
        const data = await response.json();

        if (data.error) {
            console.log("Gemini API Error:", data.error.message);
            return "Sorry, I encountered an error. Please try again.";
        }

        return data.candidates[0].content.parts[0].text;
    } catch (err) {
        console.log("Error calling Gemini API:", err);
        return "Sorry, I couldn't connect to the AI service. Please try again.";
    }
};

export default getGeminiResponse;