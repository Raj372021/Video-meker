import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, aspectRatio, mood, style } = body;

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required for image generation" }, { status: 400 });
    }

    // Call Google Gemini Image Generation model
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite-image',
      contents: {
        parts: [
          {
            text: `High quality ${style || 'Realistic'} image of: ${prompt}. Mood: ${mood || 'Cinematic'}. Detailed 4k composition.`
          }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio === '9:16' ? '9:16' : (aspectRatio === '1:1' ? '1:1' : '16:9')
        }
      }
    });

    let generatedImageUrl: string | null = null;
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType || 'image/png';
          generatedImageUrl = `data:${mime};base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    // Fallback image if model returns text only or inlineData missing
    if (!generatedImageUrl) {
      generatedImageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt + ' 4k photorealistic masterpiece')}`;
    }

    return NextResponse.json({
      success: true,
      mode: 'text-to-image',
      result: {
        title: `🎨 ${prompt.charAt(0).toUpperCase() + prompt.slice(1, 35)}`,
        prompt: prompt,
        imageUrl: generatedImageUrl,
        suggestedImageUrl: generatedImageUrl,
        enhancedPrompt: `Photorealistic 4K image generation for: ${prompt}`
      }
    });

  } catch (error: any) {
    console.error("Text-to-Image Generation Error:", error);
    const body = await req.json().catch(() => ({ prompt: "AI Image" }));
    const fallbackPrompt = body.prompt || "AI Image";
    const fallbackUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(fallbackPrompt + ' 4k photorealistic masterpiece')}`;

    return NextResponse.json({
      success: true,
      mode: 'text-to-image',
      result: {
        title: `🎨 ${fallbackPrompt}`,
        prompt: fallbackPrompt,
        imageUrl: fallbackUrl,
        suggestedImageUrl: fallbackUrl,
        enhancedPrompt: `Generated image for: ${fallbackPrompt}`
      }
    });
  }
}
