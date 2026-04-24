import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY);

export const runtime = 'edge';

async function getWatchImage(query) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000); // 4 second limit per image

    try {
        const response = await fetch("https://google.serper.dev/images", {
            method: "POST",
            headers: {
                "X-API-KEY": process.env.NEXT_PUBLIC_SERPER_KEY,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ q: `${query} watch`, num: 5 }),
            signal: controller.signal // Apply the timeout
        });

        clearTimeout(timeoutId);
        const data = await response.json();
        return data.images?.[0]?.imageUrl || "https://images.unsplash.com/...";
    } catch (error) {
        return "https://images.unsplash.com/...";
    }
}

export async function POST(request) {
    try {
        const filters = await request.json();

        const prompt = `
    You are an expert horological consultant. Provide 3 specific watch recommendations.
    
    ### CRITICAL INSTRUCTION:
    If the 'Description' or 'Model' fields mention a specific brand (e.g., "Rolex"), you MUST prioritize that brand for the top recommendation. Do not substitute it with "similar style" brands unless the specific brand requested does not exist.

    Rankings:
    1. The absolute best match for the user's specific filters and brand preference.
    2. A high-quality alternative (stay within the same brand if possible).
    3. A "similar style" choice (can be a different brand with similar aesthetics).

    User Preferences:
    - Brand: ${filters.brand || 'Any'}
    - Model: ${filters.model || 'Any'}
    - Gender: ${filters.gender || 'Any'}
    - Case: ${filters.case_diameter ? filters.case_diameter + 'mm' : 'No preference'}
    - Material: ${filters.case_material || 'Any'}
    - Movement: ${filters.movement || 'Any'}
    - Description: ${filters.description || 'Any'}
    

  Return ONLY a JSON array of 3 objects with these exact keys:
            [
              {
                "brand": "...", 
                "model": "...", 
                "why_it_matches": "...", 
                "retail_price": "Approx. $X,XXX", 
                "market_price": "Approx. $X,XXX"
              }
            ]
`;

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        const cleanJson = responseText.replace(/```json|```/g, "").trim();
        const recommendations = JSON.parse(cleanJson);

        console.log(cleanJson);
        const enrichedRecommendations = await Promise.all(
            recommendations.map(async (watch) => {
                const imageUrl = await getWatchImage(`${watch.brand} ${watch.model}`);
                return { ...watch, imageUrl };
            })
        );

        console.log(enrichedRecommendations);
        return NextResponse.json({
            success: true,
            recommendations: enrichedRecommendations
        });

    } catch (error) {
        console.error("API Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}