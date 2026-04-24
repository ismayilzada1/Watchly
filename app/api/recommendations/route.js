import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY);


async function getWatchImage(query) {
    const blockedDomains = ['pinterest.com', 'instagram.com', 'facebook.com', 'chrono24.com','luxurywatchesusa.com',];

    try {
        const response = await fetch("https://google.serper.dev/images", {
            method: "POST",
            headers: {
                "X-API-KEY": process.env.NEXT_PUBLIC_SERPER_KEY,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                q: `${query} luxury watch official photo`,
                num: 3,
                engine: "google_images"
            }),
        });

        const data = await response.json();

        const validImage = data.images?.find(img => {
            const isBlocked = blockedDomains.some(domain => img.imageUrl.includes(domain));
            const isLikelyImage = /\.(jpg|jpeg|png|webp)/i.test(img.imageUrl);
            return !isBlocked && isLikelyImage;
        });

        if (validImage) {
            console.log("validImage returned");
            return validImage.imageUrl;
        }

        return `https://source.unsplash.com/featured/?watch,${encodeURIComponent(query)}`;

    } catch (error) {
        console.error("Image Fetch Error:", error);
        return "https://images.unsplash.com/photo-1547996160-81dfa63595dd?q=80&w=1000";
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