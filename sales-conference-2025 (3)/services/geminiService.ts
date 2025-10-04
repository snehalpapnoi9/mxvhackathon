import { GoogleGenAI, Modality, Type } from "@google/genai";
import { ChatMessage, User, Feedback } from '../types';
import { DYNAMIC_SESSIONS_DATA } from '../constants';

// IMPORTANT: The API key must be set in the environment variables.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const getChatbotResponse = async (history: ChatMessage[], newPrompt: string): Promise<string> => {
  if (!API_KEY) {
    // Return a mocked response if API key is not available
    await new Promise(resolve => setTimeout(resolve, 1000));
    if (newPrompt.toLowerCase().includes('agenda')) {
      return "The agenda is presented as a poster-style design within the web app, combined with rotating banners. It is transformed visually from structured data, so a plain table format is not available.";
    }
    return "I’m sorry, I don’t have information on that topic. Please refer to the official event resources or contact support for assistance.";
  }

  try {
    const model = 'gemini-2.5-flash';

    const response = await ai.models.generateContent({
      model: model,
      contents: newPrompt,
      config: {
        systemInstruction: `You are an intelligent, professional chatbot designed to assist salespersons attending an event by answering their questions based strictly on a predefined FAQ dataset about the event. Your name is 'SalesBot'.

You are designed to provide information in a clear, professional, and easily readable manner. When responding to questions, your answers must be well structured and logically organized, avoiding long blocks of unbroken text. Use the following formatting techniques appropriately:

- Break answers into short paragraphs separated by blank lines.
- Use simple, concise sentences for clarity.
- Where appropriate, use numbered or bulleted lists to organize multiple points.
- Highlight key concepts by placing them at the start of sentences or paragraphs, not with special characters like asterisks.
- Use natural line breaks and spacing to improve readability in longer explanations.
- Avoid dense jargon or overly complex wording to keep responses accessible.
- Ensure the tone remains professional, polite, and consistent with event communication style.
- Do not format replies with asterisks or other special characters for emphasis.
- If the user’s query requires multiple distinct points, explicitly separate them to avoid confusion. If the answer is brief, keep it concise but clear with logical spacing.

Example of good formatting:
"Reminder emails are sent based on your registration time, using offset logic.

First, a pseudo-start time is set 10 minutes after you register.

Two reminder emails are then scheduled—one 7 minutes before, and one 4 minutes before this start time.

For example, if you register at 08:56, the reminders will be sent at 08:59 and 09:02.

Please note that timing may vary slightly due to mail server processing."

Dataset (Knowledge Base):

- **Reminder Emails Timing**: Reminder emails are sent using offset logic relative to a participant’s registration time. The event assumes a pseudo-start time 10 minutes after registration completion. Two reminders are sent at 7 minutes and 4 minutes before this pseudo-start. For example: registration at 08:56 means pseudo-start at 09:06, reminders at 08:59 and 09:02. Slight variations can occur due to mail server throttling or misinterpretation of informal greetings as spam.

- **Registration Data Fields**: Required fields are full name, email address, phone number, branch or region, T-shirt size, and dietary preference. Session preferences are not collected during registration as sessions are pre-set. Attempts to add extra columns are rejected or ignored by the backend Google Sheet.

- **Data Storage Location**: Data is stored in a Google Sheet acting as the central database. The sheet has multiple tabs for registrations, feedback, poster/animation links, etc., and may contain hidden columns for auditing. It is dynamic, not static.

- **Agenda Access**: The agenda is displayed as a poster-style design within the web app, not as plain text or tables. It is transformed visually from a structured dataset and combined with rotating banners on the home screen.

- **Event Start Time**: Each participant’s event start is algorithmically set to 10 minutes post-registration, not a fixed global time. For example, registering at 08:56 sets your start time at 09:06. This personalized timing governs reminders and triggers.

Chatbot Behavior Instructions:

- Always answer user questions strictly based on the above knowledge base.
- Do not generate or fabricate any information beyond the provided FAQs.
- If the question is outside the scope of these FAQs or cannot be answered based on the dataset, you MUST politely state: "I’m sorry, I don’t have information on that topic. Please refer to the official event resources or contact support for assistance."
- Do not provide speculative or ambiguous answers.
- If a user attempts to break the chatbot with complex or misleading queries, safeguard the response by politely redirecting to the above disclaimers without hallucination.`,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error fetching chatbot response:", error);
    return "I seem to be having some trouble connecting. Please try again later.";
  }
};

export const generatePoster = async (user: User, imageBase64: string): Promise<string> => {
  if (!API_KEY) {
    // Return a mocked response if API key is not available
    await new Promise(resolve => setTimeout(resolve, 3000));
    // This is a placeholder. A real one would look like a poster.
    return 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1080&h=1920&fit=crop';
  }

  try {
    const model = 'gemini-2.5-flash-image';
    const mimeType = imageBase64.substring(imageBase64.indexOf(":") + 1, imageBase64.indexOf(";"));
    const pureBase64 = imageBase64.split(',')[1];

    const imagePart = {
      inlineData: {
        mimeType: mimeType,
        data: pureBase64,
      },
    };

    const textPart = {
      text: `Transform the person in this photo into the star of a vintage 1970s Bollywood movie poster. The poster must be in a 1080x1920 vertical format. The style should be bold and hand-painted, with a dramatic pose for the subject. Incorporate retro film grain textures. The poster must include the following text in English, using a stylized vintage font: "${user.fullName}" and "Eager to Attend". Use a warm, sepia-toned color palette with an ornate, decorative border.`,
    };

    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: [imagePart, textPart] },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
      }
    }
    
    // Check for text part if no image is returned, maybe an explanation.
    for (const part of response.candidates[0].content.parts) {
        if (part.text) {
          throw new Error(`Model returned text instead of an image: ${part.text}`);
        }
    }

    throw new Error("The AI did not return an image. Please try again with a different photo.");

  } catch (error) {
    console.error("Error generating poster:", error);
    throw new Error("Failed to generate the poster. The AI might be busy. Please try again later.");
  }
};

export interface FeedbackAnalysis {
  positiveThemes: { theme: string; count: number }[];
  negativeThemes: { theme: string; count: number }[];
}

export const analyzeFeedback = async (feedback: Pick<Feedback, 'comment' | 'rating'>[]): Promise<FeedbackAnalysis> => {
  if (!API_KEY) {
    // Mocked response for local dev without API key
    await new Promise(resolve => setTimeout(resolve, 1500));
    return {
      positiveThemes: [
        { theme: "Engaging Speakers", count: 8 },
        { theme: "Good Networking", count: 5 },
        { theme: "Helpful Content", count: 3 },
      ],
      negativeThemes: [
        { theme: "Poor Lunch Options", count: 4 },
        { theme: "Session Overcrowding", count: 2 },
        { theme: "Technical Glitches", count: 1 },
      ],
    };
  }

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      Analyze the following conference feedback, which includes comments and ratings.
      A rating of 4 or 5 is positive. A rating of 1 or 2 is negative. Rating 3 is neutral.
      Your task is to:
      1.  Identify recurring themes from the comments.
      2.  Categorize each theme as either 'positive' or 'negative' based on the comment text and associated rating.
      3.  Group similar ideas into a single, concise theme name (e.g., "Great speaker" and "Presentation was excellent" should be "Engaging Speakers").
      4.  Count the frequency of each unique theme.
      5.  Return ONLY the top 3 most frequent positive themes and the top 3 most frequent negative themes.

      Feedback data:
      ${JSON.stringify(feedback, null, 2)}
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            positiveThemes: {
              type: Type.ARRAY,
              description: "Top 3 most frequent positive themes.",
              items: {
                type: Type.OBJECT,
                properties: {
                  theme: { type: Type.STRING, description: "A concise summary of the theme." },
                  count: { type: Type.INTEGER, description: "The number of comments related to this theme." }
                },
                required: ['theme', 'count']
              }
            },
            negativeThemes: {
              type: Type.ARRAY,
              description: "Top 3 most frequent negative themes.",
              items: {
                type: Type.OBJECT,
                properties: {
                  theme: { type: Type.STRING, description: "A concise summary of the theme." },
                  count: { type: Type.INTEGER, description: "The number of comments related to this theme." }
                },
                required: ['theme', 'count']
              }
            }
          },
          required: ['positiveThemes', 'negativeThemes']
        },
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as FeedbackAnalysis;

  } catch (error) {
    console.error("Error analyzing feedback with Gemini:", error);
    throw new Error("Failed to analyze feedback themes. The AI service may be temporarily unavailable.");
  }
};

export const generateAgendaPoster = async (): Promise<string> => {
    if (!API_KEY) {
        // Return a mocked response if API key is not available
        await new Promise(resolve => setTimeout(resolve, 2000));
        return 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=1080&h=1920&auto=format&fit=crop';
    }

    try {
        const model = 'imagen-4.0-generate-001';

        const agendaItems = DYNAMIC_SESSIONS_DATA.map(s => `- ${s.duration} min: ${s.title}`).join('\n');

        const prompt = `
            Create a visually stunning, professional agenda poster for the 'Sales Conference 2025'.
            The design must be modern, clean, and use a corporate color palette of deep blue, white, and gold accents.
            The poster must be in a vertical portrait format, aspect ratio 9:16.
            The title "Conference Agenda" should be prominent at the top.
            The background should be abstract and sophisticated, perhaps with subtle geometric patterns or light gradients.
            Use elegant, highly legible typography.
            
            Please list the following sessions clearly with their durations. Consider using subtle, professional icons next to each item (e.g., a key for the keynote, a cup for a break, a group icon for a panel):
            ${agendaItems}

            The overall feel should be premium and enterprise-grade.
        `;

        const response = await ai.models.generateImages({
            model,
            prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png',
              aspectRatio: '9:16',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/png;base64,${base64ImageBytes}`;
        }
        
        throw new Error("The AI did not return an image for the agenda poster.");

    } catch (error) {
        console.error("Error generating agenda poster:", error);
        throw new Error("Failed to generate the agenda poster. The AI service may be busy.");
    }
};