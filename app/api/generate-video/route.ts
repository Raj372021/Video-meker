import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import {
  createReplicatePrediction,
  checkReplicatePredictionStatus,
  SUPPORTED_MODELS,
  GenerateVideoOptions
} from "@/lib/replicate-video";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export async function POST(req: NextRequest) {
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body provided in request." },
      { status: 400 }
    );
  }

  const {
    prompt,
    duration = 5,
    aspect_ratio = "16:9",
    resolution = "360p",
    generate_audio = true,
    model = "gemini-omni-1.2-flash",
    image,
    userToken
  } = body;

  const cleanPrompt = typeof prompt === "string" ? prompt.trim() : "";

  if (!cleanPrompt && !image) {
    return NextResponse.json(
      { success: false, error: "Prompt or image is required to generate video." },
      { status: 400 }
    );
  }

  // 1. GOOGLE GEMINI OMNI FLASH (Native Real MP4 Video API)
  if (model === "gemini-omni-1.2-flash") {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          success: false,
          isBillingError: true,
          error: "GEMINI_API_KEY is not set. Please select a billing-enabled Gemini API key in Settings > Secrets."
        },
        { status: 400 }
      );
    }

    const validDurationSec = Math.max(3, Math.min(15, Math.round(Number(duration) || 5)));
    const validAspectRatio = aspect_ratio === "9:16" ? "9:16" : "16:9";
    const validResolution =
      resolution === "4k"
        ? "4k"
        : resolution === "1080p"
        ? "1080p"
        : resolution === "720p"
        ? "720p"
        : "360p";

    const finalPrompt =
      cleanPrompt || "Smooth cinematic camera motion bringing this scene to life in 4K.";

    let interactionInput: any = finalPrompt;
    if (typeof image === "string" && image.startsWith("data:")) {
      const match = image.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        interactionInput = [
          {
            type: "image",
            mime_type: match[1],
            data: match[2],
          },
          {
            type: "text",
            text: finalPrompt,
          }
        ];
      }
    }

    try {
      const interaction: any = await ai.interactions.create({
        model: "gemini-omni-1.2-flash",
        input: interactionInput,
        background: true,
        store: true,
        stream: false,
        response_format: {
          type: "video",
          aspect_ratio: validAspectRatio,
          duration: `${validDurationSec}s`,
          resolution: validResolution,
        },
      });

      if (interaction?.status === "completed" && interaction?.output_video) {
        return NextResponse.json({
          success: true,
          provider: "gemini",
          status: "succeeded",
          predictionId: interaction.id,
          outputUrl: `/api/video-file?interactionId=${encodeURIComponent(interaction.id)}`,
          prompt: finalPrompt,
          duration: validDurationSec,
          aspect_ratio: validAspectRatio,
          resolution: validResolution,
          model: "gemini-omni-1.2-flash",
        });
      }

      if (interaction?.status === "failed" || interaction?.status === "cancelled") {
        return NextResponse.json(
          {
            success: false,
            provider: "gemini",
            status: "failed",
            error: interaction?.error?.message || "Gemini Omni Flash video generation failed.",
          },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        provider: "gemini",
        status: interaction?.status || "in_progress",
        predictionId: interaction.id,
        pollingUrl: `/api/video-status?provider=gemini&id=${encodeURIComponent(interaction.id)}`,
        prompt: finalPrompt,
        duration: validDurationSec,
        aspect_ratio: validAspectRatio,
        resolution: validResolution,
        model: "gemini-omni-1.2-flash",
      });
    } catch (err: any) {
      const rawMsg = err?.message || err?.toString() || "Failed to start Gemini Omni video generation.";
      console.error("Gemini Omni Flash video error:", rawMsg);

      const isQuotaOrBilling =
        rawMsg.includes("403") ||
        rawMsg.includes("429") ||
        rawMsg.includes("PERMISSION_DENIED") ||
        rawMsg.includes("RESOURCE_EXHAUSTED") ||
        rawMsg.includes("billing") ||
        rawMsg.includes("paid") ||
        rawMsg.includes("API_KEY_INVALID");

      const cleanError = isQuotaOrBilling
        ? `Google Cloud Billing / Paid Gemini API Key Required: Real MP4 video generation with Gemini Omni Flash requires a billing-enabled Google Cloud project attached to your GEMINI_API_KEY in Settings > Secrets. (${rawMsg})`
        : rawMsg;

      return NextResponse.json(
        {
          success: false,
          provider: "gemini",
          error: cleanError,
          rawError: rawMsg,
          isBillingError: isQuotaOrBilling,
        },
        { status: isQuotaOrBilling ? 402 : 500 }
      );
    }
  }

  // 2. REPLICATE VIDEO MODELS (google/veo-3.1-fast, kwaivgi/kling-v3-video)
  const options: GenerateVideoOptions = {
    prompt: cleanPrompt,
    duration: Number(duration) <= 5 ? 5 : 8,
    aspect_ratio: aspect_ratio || "16:9",
    resolution: resolution || "720p",
    generate_audio: generate_audio !== false,
    model: model || "google/veo-3.1-fast",
    userToken: userToken ? userToken.trim() : undefined
  };

  try {
    const predictionInfo = await createReplicatePrediction(options);

    const startTime = Date.now();
    let latestStatus = predictionInfo.status;
    let outputUrl: string | null = null;
    let lastError: string | null = null;

    while (Date.now() - startTime < 12000) {
      await new Promise((res) => setTimeout(res, 2500));
      const pollResult = await checkReplicatePredictionStatus(
        predictionInfo.predictionId,
        options.userToken
      );

      latestStatus = pollResult.status;
      if (pollResult.status === "succeeded" && pollResult.outputUrl) {
        outputUrl = pollResult.outputUrl;
        break;
      }
      if (pollResult.status === "failed" || pollResult.status === "canceled") {
        lastError = pollResult.error || "Replicate video generation failed.";
        break;
      }
    }

    if (latestStatus === "succeeded" && outputUrl) {
      return NextResponse.json({
        success: true,
        provider: "replicate",
        status: "succeeded",
        predictionId: predictionInfo.predictionId,
        outputUrl,
        prompt: options.prompt,
        duration: options.duration,
        aspect_ratio: options.aspect_ratio,
        resolution: options.resolution,
        generate_audio: options.generate_audio,
        model: options.model
      });
    }

    if (latestStatus === "failed" || latestStatus === "canceled") {
      return NextResponse.json(
        {
          success: false,
          provider: "replicate",
          status: "failed",
          predictionId: predictionInfo.predictionId,
          error: lastError || "Replicate video generation failed."
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      provider: "replicate",
      status: latestStatus,
      predictionId: predictionInfo.predictionId,
      pollingUrl: `/api/video-status?provider=replicate&id=${encodeURIComponent(predictionInfo.predictionId)}`,
      prompt: options.prompt,
      duration: options.duration,
      aspect_ratio: options.aspect_ratio,
      resolution: options.resolution,
      generate_audio: options.generate_audio,
      model: options.model
    });
  } catch (err: any) {
    const rawMsg = err?.message || err?.toString() || "An error occurred while contacting Replicate API.";
    console.error("Error in /api/generate-video:", rawMsg);

    const isBillingError = rawMsg.includes("402") || rawMsg.includes("Insufficient credit") || rawMsg.includes("Payment Required");
    const isAuthError = rawMsg.includes("401") || rawMsg.includes("Unauthenticated") || rawMsg.includes("invalid token");

    let cleanError = rawMsg;
    if (isBillingError) {
      cleanError = "Replicate API Insufficient Credit (402): Your Replicate account needs credits at replicate.com/account/billing, or switch Engine to Gemini Omni Flash (Real MP4).";
    } else if (isAuthError) {
      cleanError = "Replicate API Key Error (401): Invalid or expired API token. Please check API Settings.";
    }

    return NextResponse.json(
      {
        success: false,
        provider: "replicate",
        error: cleanError,
        rawError: rawMsg,
        isBillingError,
        isAuthError
      },
      { status: isBillingError ? 402 : isAuthError ? 401 : 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    supportedModels: [
      {
        id: "gemini-omni-1.2-flash",
        name: "Gemini Omni Flash",
        description: "Google native MP4 video generation (Text-to-Video & Photo-to-Video, Eco 360p to 1080p)",
        durations: [3, 5, 8, 10, 15],
        aspectRatios: ["16:9", "9:16"],
        resolutions: ["360p", "720p", "1080p"]
      },
      ...SUPPORTED_MODELS
    ]
  });
}
