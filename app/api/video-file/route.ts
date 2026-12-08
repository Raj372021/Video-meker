import { GoogleGenAI, GenerateVideosOperation } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const interactionId = searchParams.get("interactionId");
    const operationName = searchParams.get("operationName");

    // 1. Gemini Interactions API (gemini-omni-1.2-flash) video stream
    if (interactionId) {
      const interaction: any = await ai.interactions.get(interactionId);
      const videoPart = interaction?.output_video;

      if (!videoPart) {
        return new NextResponse("Video is not ready or missing from interaction output", { status: 404 });
      }

      if (videoPart.data) {
        const videoBuffer = Buffer.from(videoPart.data, "base64");
        return new NextResponse(videoBuffer, {
          status: 200,
          headers: {
            "Content-Type": videoPart.mime_type || "video/mp4",
            "Content-Disposition": 'inline; filename="omnicine_gemini_video.mp4"',
            "Cache-Control": "public, max-age=86400",
          },
        });
      }

      if (videoPart.uri) {
        const videoRes = await fetch(videoPart.uri, {
          headers: {
            "x-goog-api-key": process.env.GEMINI_API_KEY || "",
          },
        });

        if (!videoRes.ok) {
          return new NextResponse(`Failed to fetch Gemini video: ${videoRes.statusText}`, {
            status: videoRes.status,
          });
        }

        const videoBuffer = await videoRes.arrayBuffer();
        return new NextResponse(videoBuffer, {
          status: 200,
          headers: {
            "Content-Type": videoPart.mime_type || "video/mp4",
            "Content-Disposition": 'inline; filename="omnicine_gemini_video.mp4"',
            "Cache-Control": "public, max-age=86400",
          },
        });
      }

      return new NextResponse("Video data unavailable", { status: 404 });
    }

    // 2. Legacy Veo operationName fallback
    if (!operationName) {
      return new NextResponse("interactionId or operationName parameter is required", { status: 400 });
    }

    const op = new GenerateVideosOperation();
    op.name = operationName;

    const updated = await ai.operations.getVideosOperation({ operation: op });
    const videoUri = updated.response?.generatedVideos?.[0]?.video?.uri;

    if (!videoUri) {
      return new NextResponse("Video URI is not available or processing incomplete", { status: 404 });
    }

    const videoRes = await fetch(videoUri, {
      headers: {
        'x-goog-api-key': process.env.GEMINI_API_KEY || ''
      }
    });

    if (!videoRes.ok) {
      return new NextResponse(`Failed to fetch video: ${videoRes.statusText}`, { status: videoRes.status });
    }

    const videoBuffer = await videoRes.arrayBuffer();

    return new NextResponse(videoBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Disposition': 'inline; filename="veo_generated_video.mp4"',
        'Cache-Control': 'public, max-age=86400'
      }
    });

  } catch (err: any) {
    console.error("Video file streaming error:", err);
    return new NextResponse("Internal server error streaming video", { status: 500 });
  }
}
