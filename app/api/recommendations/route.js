import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY);


async function getWatchImage(query) {
    try {
        const response = await fetch("https://google.serper.dev/images", {
            method: "POST",
            headers: {
                "X-API-KEY": process.env.NEXT_PUBLIC_SERPER_KEY,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                q: `${query} watch`,
                num: 1,
            }),
        });
        const data = await response.json();
        return data.images?.[0]?.imageUrl || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000";
    } catch (error) {
        return "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000";
    }
}

export async function POST(request) {
    try {
        const filters = await request.json();

        const prompt = `
            You are an expert horological consultant. Provide 3 specific watch recommendations.
            Rank them: The first should be the absolute best match for the user's specific filters. 
            The following two should be high-quality alternatives or "similar style" choices.

            User Preferences:
            - Brand: ${filters.brand || 'Any'}
            - Model: ${filters.model || 'Any'}
            - Gender: ${filters.gender || 'Any'}
            - Case: ${filters.case_diameter ? filters.case_diameter + 'mm' : 'No preference'}
            - Material: ${filters.case_material || 'Any'}
            - Movement: ${filters.movement || 'Any'}
            - Description: ${filters.description || 'Any'}
            

            Return ONLY a JSON array of 3 objects:
            [
              {"brand": "...", "model": "...", "why_it_matches": "..."},
              {"brand": "...", "model": "...", "why_it_matches": "..."},
              {"brand": "...", "model": "...", "why_it_matches": "..."}
            ]
        `;

        console.log(prompt);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        const cleanJson = responseText.replace(/```json|```/g, "").trim();
        const recommendations = JSON.parse(cleanJson);

        console.log(prompt);
        console.log(cleanJson);
        const enrichedRecommendations = await Promise.all(
            recommendations.map(async (watch) => {
                const imageUrl = await getWatchImage(`${watch.brand} ${watch.model}`);
                return { ...watch, imageUrl };
            })
        );

        return NextResponse.json({
            success: true,
            recommendations: enrichedRecommendations // Returns the array of 3
        });

    } catch (error) {
        console.error("API Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}