import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { checkReplicatePredictionStatus } from "@/lib/replicate-video";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function resolveStatus(provider: string, predictionId: string, userToken?: string) {
  if (provider === "gemini") {
    const interaction: any = await ai.interactions.get(predictionId);
    const status = interaction?.status || "in_progress";

    if (status === "completed") {
      const hasVideo = Boolean(interaction?.output_video?.data || interaction?.output_video?.uri);
      if (!hasVideo) {
        return {
          success: false,
          provider: "gemini",
          predictionId,
          status: "failed",
          done: true,
          outputUrl: null,
          error: "Gemini completed the request without returning video data.",
          model: "gemini-omni-1.2-flash"
        };
      }
      return {
        success: true,
        provider: "gemini",
        predictionId,
        status: "succeeded",
        done: true,
        outputUrl: `/api/video-file?interactionId=${encodeURIComponent(predictionId)}`,
        error: null,
        model: "gemini-omni-1.2-flash"
      };
    }

    if (status === "failed" || status === "cancelled") {
      return {
        success: false,
        provider: "gemini",
        predictionId,
        status: "failed",
        done: true,
        outputUrl: null,
        error: interaction?.error?.message || "Gemini Omni Flash video generation failed.",
        model: "gemini-omni-1.2-flash"
      };
    }

    return {
      success: true,
      provider: "gemini",
      predictionId,
      status: "processing",
      done: false,
      outputUrl: null,
      error: null,
      model: "gemini-omni-1.2-flash"
    };
  }

  const result = await checkReplicatePredictionStatus(predictionId, userToken);
  return {
    success: true,
    provider: "replicate",
    predictionId: result.id,
    status: result.status,
    done: result.status === "succeeded" || result.status === "failed" || result.status === "canceled",
    outputUrl: result.outputUrl || null,
    error: result.error || null,
    logs: result.logs || null,
    model: result.model
  };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const predictionId = searchParams.get("id");
    const provider = searchParams.get("provider") || "replicate";
    const userToken = searchParams.get("userToken") || searchParams.get("token") || undefined;

    if (!predictionId) {
      return NextResponse.json(
        { error: "Prediction ID ('id') is required." },
        { status: 400 }
      );
    }

    const payload = await resolveStatus(provider, predictionId, userToken);
    return NextResponse.json(payload);
  } catch (err: any) {
    const errorMsg = err?.message || err?.toString() || "Failed to query video generation status.";
    return NextResponse.json(
      {
        success: false,
        done: true,
        status: "failed",
        error: errorMsg
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const predictionId = body.id || body.predictionId || body.operationName;
    const provider = body.provider || "replicate";
    const userToken = body.userToken || body.token || undefined;

    if (!predictionId) {
      return NextResponse.json(
        { error: "Prediction ID ('id') is required." },
        { status: 400 }
      );
    }

    const payload = await resolveStatus(provider, predictionId, userToken);
    return NextResponse.json(payload);
  } catch (err: any) {
    const errorMsg = err?.message || err?.toString() || "Failed to query video generation status.";
    return NextResponse.json(
      {
        success: false,
        done: true,
        status: "failed",
        error: errorMsg
      },
      { status: 500 }
    );
  }
}
