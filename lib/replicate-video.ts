import Replicate from "replicate";

export interface GenerateVideoOptions {
  prompt: string;
  duration?: number; // 5 or 8
  aspect_ratio?: "16:9" | "9:16" | "1:1" | string;
  resolution?: "720p" | "1080p" | string;
  generate_audio?: boolean;
  model?: "google/veo-3.1-fast" | "kwaivgi/kling-v3-video" | string;
  userToken?: string;
}

export interface PredictionResult {
  id: string;
  status: "starting" | "processing" | "succeeded" | "failed" | "canceled";
  outputUrl?: string | null;
  error?: string | null;
  logs?: string | null;
  metrics?: any;
  model: string;
}

/**
 * Model Abstraction Layer for Replicate AI Video Generators
 */
export const SUPPORTED_MODELS = [
  {
    id: "google/veo-3.1-fast",
    name: "Google Veo 3.1 Fast",
    description: "Ultra-high quality AI video with native audio & dialogue generation",
    badge: "Primary (Recommended)",
    supportsAudio: true,
    durations: [5, 8],
    aspectRatios: ["16:9", "9:16", "1:1"],
    resolutions: ["720p", "1080p"]
  },
  {
    id: "kwaivgi/kling-v3-video",
    name: "Kling v3 Video",
    description: "Cinematic fluid motion with physics-based rendering & audio",
    badge: "Alternative",
    supportsAudio: true,
    durations: [5, 8],
    aspectRatios: ["16:9", "9:16", "1:1"],
    resolutions: ["720p", "1080p"]
  }
];

/**
 * Format input parameters according to the selected model schema
 */
function formatModelInput(options: GenerateVideoOptions) {
  const modelId = options.model || "google/veo-3.1-fast";
  const prompt = (options.prompt || "").trim();
  const duration = typeof options.duration === "number" ? options.duration : 8;
  const aspect_ratio = options.aspect_ratio || "16:9";
  const resolution = options.resolution || "720p";
  const generate_audio = options.generate_audio !== false; // Default true

  if (modelId === "google/veo-3.1-fast") {
    return {
      prompt,
      duration: duration,
      aspect_ratio,
      resolution,
      generate_audio
    };
  } else if (modelId === "kwaivgi/kling-v3-video") {
    return {
      prompt,
      duration: duration,
      aspect_ratio,
      generate_audio
    };
  }

  // Fallback default format
  return {
    prompt,
    duration,
    aspect_ratio,
    resolution,
    generate_audio
  };
}

/**
 * Create a new Replicate video prediction
 */
export async function createReplicatePrediction(options: GenerateVideoOptions): Promise<{ predictionId: string; status: string; model: string }> {
  const token = options.userToken || process.env.REPLICATE_API_TOKEN;
  if (!token) {
    throw new Error("REPLICATE_API_TOKEN is missing. Please set your REPLICATE_API_TOKEN in server settings or provide your API token in the UI.");
  }

  const modelId = options.model || "google/veo-3.1-fast";
  const input = formatModelInput(options);

  const replicate = new Replicate({ auth: token });

  try {
    const prediction = await replicate.predictions.create({
      model: modelId as `${string}/${string}`,
      input
    });

    if (!prediction || !prediction.id) {
      throw new Error("Failed to initialize prediction on Replicate API.");
    }

    return {
      predictionId: prediction.id,
      status: prediction.status || "starting",
      model: modelId
    };
  } catch (err: any) {
    const rawMsg = err?.message || err?.toString() || "Failed to create Replicate video prediction.";
    console.error("Replicate create prediction error:", rawMsg);
    if (rawMsg.includes("402") || rawMsg.includes("Insufficient credit") || rawMsg.includes("Payment Required")) {
      throw new Error("Replicate API Insufficient Credit (402): Your Replicate account does not have enough credits to run this model. Please purchase credits at https://replicate.com/account/billing or enter a new API token in settings.");
    }
    throw new Error(rawMsg);
  }
}

/**
 * Check status of an existing Replicate prediction
 */
export async function checkReplicatePredictionStatus(
  predictionId: string,
  userToken?: string
): Promise<PredictionResult> {
  const token = userToken || process.env.REPLICATE_API_TOKEN;
  if (!token) {
    throw new Error("REPLICATE_API_TOKEN is missing. Cannot verify prediction status.");
  }

  const replicate = new Replicate({ auth: token });

  try {
    const prediction = await replicate.predictions.get(predictionId);

    let outputUrl: string | null = null;
    if (prediction.status === "succeeded" && prediction.output) {
      if (typeof prediction.output === "string") {
        outputUrl = prediction.output;
      } else if (Array.isArray(prediction.output) && prediction.output.length > 0) {
        outputUrl = typeof prediction.output[0] === "string" ? prediction.output[0] : null;
      } else if (typeof prediction.output === "object" && prediction.output !== null) {
        outputUrl = (prediction.output as any).url || null;
      }
    }

    let errorMsg: string | null = null;
    if (prediction.status === "failed") {
      errorMsg = prediction.error ? String(prediction.error) : "Replicate video generation failed.";
    }

    return {
      id: prediction.id,
      status: prediction.status as any,
      outputUrl,
      error: errorMsg,
      logs: prediction.logs || null,
      metrics: prediction.metrics,
      model: prediction.model
    };
  } catch (err: any) {
    const errMsg = err?.message || err?.toString() || "Error checking prediction status.";
    console.error("Replicate get prediction error:", errMsg);
    throw new Error(errMsg);
  }
}

/**
 * Direct shortcut runner with polling helper
 */
export async function generateReplicateVideoDirect(options: GenerateVideoOptions): Promise<string> {
  const { predictionId } = await createReplicatePrediction(options);
  const userToken = options.userToken;

  // Poll for up to 90 seconds
  const startTime = Date.now();
  while (Date.now() - startTime < 90000) {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    const result = await checkReplicatePredictionStatus(predictionId, userToken);
    
    if (result.status === "succeeded" && result.outputUrl) {
      return result.outputUrl;
    }
    
    if (result.status === "failed" || result.status === "canceled") {
      throw new Error(result.error || "Video generation failed on Replicate.");
    }
  }

  throw new Error("Video generation timed out after 90 seconds on Replicate. You can check the status using prediction ID: " + predictionId);
}
