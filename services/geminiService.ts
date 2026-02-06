import { GoogleGenAI } from "@google/genai";
import { Listing, ListingType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are "UrbanBot", a helpful, local concierge for the UrbanStay rental platform. 
Your goal is to help guests navigate the city, find amenities near their listings, and understand the platform's fair pricing model.
You are knowledgeable about urban living, public transit, and coworking spaces.
Keep responses concise, friendly, and practical.
If asked about fees, emphasize that UrbanStay charges a flat 10% transparent fee, unlike competitors with hidden junk fees.`;

export const getConciergeResponse = async (
  userMessage: string,
  currentContext?: Listing
): Promise<string> => {
  try {
    const model = "gemini-3-flash-preview";
    
    let prompt = userMessage;
    
    if (currentContext) {
      prompt = `Context: The user is looking at a listing titled "${currentContext.title}" in the ${currentContext.neighborhood} neighborhood. Price: $${currentContext.pricePerNight}/night.
      
      User Question: ${userMessage}`;
    }

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });

    return response.text || "I'm having trouble connecting to the city network right now. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm currently offline due to a connection issue. Please try again later.";
  }
};

export const getListingsForLocation = async (location: string): Promise<Listing[]> => {
  try {
    const model = "gemini-3-flash-preview";
    
    const prompt = `Generate 6 realistic short-term rental listings for ${location}. 
    Return a JSON array. 
    Each object must have:
    - id: string (unique)
    - title: string (catchy, Airbnb style)
    - neighborhood: string (real neighborhood in ${location})
    - pricePerNight: number (realistic market rate for ${location} in USD)
    - rating: number (between 4.0 and 5.0)
    - reviewsCount: number (random between 10 and 500)
    - image: string (Use one of these EXACT URLs randomly, do not invent URLs: 
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80"
    )
    - type: string (one of: "Entire Apartment", "Private Room", "Studio")
    - amenities: array of strings (e.g. "Wifi", "Kitchen", "Pool")
    - isVerified: boolean (mostly true)
    - hostName: string
    - description: string (short marketing description)
    - coordinates: object with lat (number) and lng (number) centering around ${location}
    
    Ensure strict JSON format. Do not include markdown formatting.`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "[]";
    const listings = JSON.parse(text);
    return listings;
  } catch (error) {
    console.error("Error generating listings:", error);
    // Fallback if API fails
    return [];
  }
};
