import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { generateReplicateVideoDirect } from "@/lib/replicate-video";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

function parseDurationToSeconds(durationInput?: string | number): number {
  if (typeof durationInput === 'number' && !Number.isNaN(durationInput)) {
    return Math.max(5, Math.min(300, Math.round(durationInput)));
  }
  const str = String(durationInput || '15s').trim().toLowerCase();
  if (str.endsWith('m')) {
    const mins = parseFloat(str.replace('m', ''));
    if (!Number.isNaN(mins)) return Math.max(5, Math.min(300, Math.round(mins * 60)));
  }
  if (str.endsWith('s')) {
    const secs = parseFloat(str.replace('s', ''));
    if (!Number.isNaN(secs)) return Math.max(5, Math.min(300, Math.round(secs)));
  }
  const raw = parseFloat(str);
  if (!Number.isNaN(raw)) return Math.max(5, Math.min(300, Math.round(raw)));
  return 15;
}

function formatMMSS(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function getTargetSceneCount(totalSeconds: number): number {
  if (totalSeconds <= 10) return 3;
  if (totalSeconds <= 30) return 4;
  if (totalSeconds <= 60) return 8;   // 1 min (~7.5s/scene)
  if (totalSeconds <= 120) return 12; // 2 min (~10s/scene)
  if (totalSeconds <= 180) return 15; // 3 min (~12s/scene)
  return 20;                          // 5 min (~15s/scene)
}

const CAMERA_MOTIONS = ["slow-zoom-in", "pan-right", "dolly-zoom", "pan-left", "pan-up-slow"];
const PARTICLE_EFFECTS = ["sunlight", "sparks", "embers", "stars"];

function buildDynamicFallbackScenes(
  videoPrompt: string,
  totalSeconds: number,
  sceneCount: number,
  style?: string,
  mood?: string,
  language?: string
) {
  const beatTemplates = [
    { label: "Opening Establishing Shot", angle: "sweeping aerial wide angle sunrise shot", motion: "slow-zoom-in", particle: "sunlight" },
    { label: "World & Atmosphere Intro", angle: "cinematic low-angle tracking shot with atmospheric depth", motion: "pan-right", particle: "sunlight" },
    { label: "Rising Momentum", angle: "dynamic medium tracking shot with dramatic lighting", motion: "pan-left", particle: "sparks" },
    { label: "Deep Story Progression", angle: "immersive Steadicam forward dolly movement", motion: "dolly-zoom", particle: "embers" },
    { label: "Detail & Emotion Focus", angle: "close-up macro cinematic detail with shallow depth of field", motion: "slow-zoom-in", particle: "sunlight" },
    { label: "Midpoint Turning Moment", angle: "dramatic 360 orbit shot with golden hour rim light", motion: "pan-right", particle: "sparks" },
    { label: "High-Octane Action Sequence", angle: "fast-paced cinematic drone follow shot", motion: "dolly-zoom", particle: "embers" },
    { label: "Climax & Peak Visuals", angle: "epic widescreen anamorphic climax composition", motion: "slow-zoom-in", particle: "stars" },
    { label: "Reflective Transition", angle: "smooth slow-motion lateral pan with glowing bokeh", motion: "pan-left", particle: "sunlight" },
    { label: "Grand Cinematic Finale", angle: "breathtaking crane-up pull-away ending shot", motion: "pan-up-slow", particle: "stars" },
  ];

  const isHindi = language === 'hi';
  const scenes = [];
  for (let i = 0; i < sceneCount; i++) {
    const startSec = Math.round((i / sceneCount) * totalSeconds);
    const endSec = Math.round(((i + 1) / sceneCount) * totalSeconds);
    const beat = beatTemplates[Math.floor((i / sceneCount) * beatTemplates.length)] || beatTemplates[i % beatTemplates.length];
    const progressPct = Math.round(((i + 1) / sceneCount) * 100);

    scenes.push({
      sceneNumber: i + 1,
      time: `${formatMMSS(startSec)} - ${formatMMSS(endSec)}`,
      title: `Scene ${i + 1}: ${beat.label}`,
      description: isHindi
        ? `Bhag ${i + 1}/${sceneCount} (${progressPct}%): ${videoPrompt} — ${beat.label} cinematic drishya.`
        : `Part ${i + 1}/${sceneCount} (${progressPct}%): ${videoPrompt} — ${beat.label} sequence.`,
      visualPrompt: `${videoPrompt}, ${beat.angle}, ${style || 'Ultra Realistic 4K'}, ${mood || 'Cinematic Epic'} lighting, film grain, scene ${i + 1} of ${sceneCount}, masterpiece`,
      cameraMotion: CAMERA_MOTIONS[i % CAMERA_MOTIONS.length],
      particleEffect: PARTICLE_EFFECTS[i % PARTICLE_EFFECTS.length]
    });
  }
  return scenes;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      prompt,
      mode,
      mood,
      aspectRatio,
      duration,
      style,
      image,
      resolution,
      replicateToken,
      skipReplicate,
      language
    } = body;

    if (!prompt && mode !== 'image-to-video' && mode !== 'moving-image') {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const videoPrompt = (prompt || 'A breathtaking cinematic AI motion film').trim();
    const totalSeconds = parseDurationToSeconds(duration);
    const sceneCount = getTargetSceneCount(totalSeconds);
    const durationLabel = totalSeconds >= 60
      ? `${(totalSeconds / 60).toFixed(totalSeconds % 60 === 0 ? 0 : 1)}m`
      : `${totalSeconds}s`;

    // 1. Text-to-Image Mode
    if (mode === 'text-to-image') {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-image',
          contents: {
            parts: [
              {
                text: `Photorealistic high quality ${style || 'Realistic'} image of: ${videoPrompt}. Mood: ${mood || 'Cinematic'}. 4K masterwork.`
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

        if (!generatedImageUrl) {
          generatedImageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(videoPrompt + ' 4k photorealistic masterpiece')}`;
        }

        return NextResponse.json({
          success: true,
          mode: 'text-to-image',
          result: {
            title: `🎨 ${videoPrompt.charAt(0).toUpperCase() + videoPrompt.slice(1, 35)}`,
            prompt: videoPrompt,
            imageUrl: generatedImageUrl,
            suggestedImageUrl: generatedImageUrl,
            enhancedPrompt: `Photorealistic 4K image generation for: ${videoPrompt}`
          }
        });
      } catch (err: any) {
        console.error("Text-to-Image error:", err);
        const fallbackUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(videoPrompt + ' 4k photorealistic masterpiece')}`;
        return NextResponse.json({
          success: true,
          mode: 'text-to-image',
          result: {
            title: `🎨 ${videoPrompt.slice(0, 35)}`,
            prompt: videoPrompt,
            imageUrl: fallbackUrl,
            suggestedImageUrl: fallbackUrl,
            enhancedPrompt: `Generated image for: ${videoPrompt}`
          }
        });
      }
    }

    // 2. Real Replicate AI MP4 Video Generation (only for short 5s-15s clips when explicitly enabled & not skipped)
    let realMp4VideoUrl: string | null = null;
    const activeReplicateToken = replicateToken || process.env.REPLICATE_API_TOKEN;
    if (activeReplicateToken && !skipReplicate && totalSeconds <= 15) {
      try {
        realMp4VideoUrl = await generateReplicateVideoDirect({
          prompt: videoPrompt,
          duration: totalSeconds <= 5 ? 5 : 8,
          aspect_ratio: aspectRatio || '16:9',
          resolution: resolution || '720p',
          userToken: activeReplicateToken,
          model: 'google/veo-3.1-fast',
          generate_audio: true
        });
      } catch (repErr) {
        console.error("Replicate generation attempt error:", repErr);
      }
    }

    // 3. Long-Form & Multi-Scene AI Video Director Storyboard using gemini-4-hydrogen
    let storyboard: any = null;
    try {
      const targetLangInstruction = language === 'en'
        ? 'Write scene descriptions in vivid cinematic English.'
        : 'Write scene descriptions in natural, engaging Hindi/Hinglish (or match the prompt language) suitable for voiceover narration.';

      const aiScriptResponse = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Create a continuous ${durationLabel} (${totalSeconds} seconds) cinematic AI movie storyboard for this prompt: "${videoPrompt}".
Mode: ${mode || 'text-to-video'}, Style: ${style || 'Ultra Realistic 4K'}, Mood: ${mood || 'Cinematic Epic'}, Aspect Ratio: ${aspectRatio || '16:9'}.
You MUST generate EXACTLY ${sceneCount} sequential, connected scenes forming a complete story arc from start (0:00) to finish (${formatMMSS(totalSeconds)}).
${targetLangInstruction}
Each scene's visualPrompt MUST be in English, ultra-detailed, unique to that exact story beat, and preserve visual continuity across all ${sceneCount} scenes.`,
        config: {
          systemInstruction: `You are an expert Hollywood & Bollywood AI Film Director creating ${sceneCount}-scene storyboards for ${durationLabel} (${totalSeconds}s) videos. Return valid JSON matching the requested schema.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Short punchy cinematic film title" },
              enhancedPrompt: { type: Type.STRING, description: "Expanded cinematic master prompt" },
              hindiSummary: { type: Type.STRING, description: "1-2 line summary in natural Hindi explaining the full film" },
              englishSummary: { type: Type.STRING, description: "1-2 line summary in English" },
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sceneNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING, description: "Short evocative scene title" },
                    description: { type: Type.STRING, description: "1-2 sentence voiceover narration line describing what happens in this scene" },
                    visualPrompt: { type: Type.STRING, description: "Detailed English visual prompt for generating this scene's frame (4k cinematic photorealistic)" },
                    cameraMotion: { type: Type.STRING, description: "One of: slow-zoom-in, pan-right, pan-left, dolly-zoom, pan-up-slow" },
                    particleEffect: { type: Type.STRING, description: "One of: sunlight, sparks, embers, stars" }
                  }
                }
              }
            }
          }
        }
      });

      const parsed = JSON.parse((aiScriptResponse.text ?? '{}').trim());
      if (parsed && parsed.scenes && Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
        storyboard = parsed;
      }
    } catch (err) {
      console.warn("Gemini storyboard generation fallback triggered:", err);
    }

    const fallbackScenes = buildDynamicFallbackScenes(
      videoPrompt,
      totalSeconds,
      sceneCount,
      style,
      mood,
      language
    );

    const rawScenes = (storyboard?.scenes && Array.isArray(storyboard.scenes) && storyboard.scenes.length >= 3)
      ? storyboard.scenes
      : fallbackScenes;

    // Normalize scene count and assign exact timestamps spanning 0:00 -> totalSeconds
    const normalizedScenes = Array.from({ length: sceneCount }, (_, idx) => {
      const source = rawScenes[idx] || rawScenes[idx % rawScenes.length] || fallbackScenes[idx];
      const startSec = Math.round((idx / sceneCount) * totalSeconds);
      const endSec = Math.round(((idx + 1) / sceneCount) * totalSeconds);
      return {
        ...source,
        sceneNumber: idx + 1,
        time: `${formatMMSS(startSec)} - ${formatMMSS(endSec)}`,
      };
    });

    const imgWidth = aspectRatio === '9:16' ? 720 : aspectRatio === '1:1' ? 1024 : 1280;
    const imgHeight = aspectRatio === '9:16' ? 1280 : aspectRatio === '1:1' ? 1024 : 720;

    const processedScenes = normalizedScenes.map((sc: any, idx: number) => {
      const seed = (Math.abs(videoPrompt.split('').reduce((a: number, b: string) => ((a << 5) - a) + b.charCodeAt(0), 0)) + idx * 7919) % 999999;
      const cleanVp = sc.visualPrompt || `${videoPrompt} scene ${idx + 1} ${style || '4k cinematic'}`;
      const generatedSceneUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanVp)}?width=${imgWidth}&height=${imgHeight}&nologo=true&seed=${seed}`;
      const useUploadedFirstFrame = idx === 0 && typeof image === 'string' && (image.startsWith('data:image') || image.startsWith('http'));

      return {
        sceneNumber: sc.sceneNumber || idx + 1,
        time: sc.time,
        title: sc.title || `Scene ${idx + 1}`,
        description: sc.description || `${videoPrompt} - Scene ${idx + 1}`,
        visualPrompt: cleanVp,
        cameraMotion: sc.cameraMotion || CAMERA_MOTIONS[idx % CAMERA_MOTIONS.length],
        particleEffect: sc.particleEffect || PARTICLE_EFFECTS[idx % PARTICLE_EFFECTS.length],
        image: useUploadedFirstFrame ? image : generatedSceneUrl
      };
    });

    const mainImageUrl = processedScenes[0]?.image || `https://image.pollinations.ai/prompt/${encodeURIComponent(videoPrompt + ' 4k cinematic masterpiece')}`;

    return NextResponse.json({
      success: true,
      isAsync: false,
      result: {
        title: storyboard?.title ? `🎬 ${storyboard.title}` : `🎬 ${videoPrompt.charAt(0).toUpperCase() + videoPrompt.slice(1, 35)}`,
        prompt: videoPrompt,
        duration: durationLabel,
        durationSeconds: totalSeconds,
        sceneCount: processedScenes.length,
        videoUrl: realMp4VideoUrl || undefined,
        imageUrl: mainImageUrl,
        suggestedImageUrl: mainImageUrl,
        enhancedPrompt: storyboard?.enhancedPrompt || `Cinematic Masterpiece (${durationLabel}) of ${videoPrompt}, shot on Arri Alexa, 60fps, 4K resolution.`,
        hindiSummary: storyboard?.hindiSummary || `Aapke prompt "${videoPrompt}" ke anusar ${durationLabel} ka ${processedScenes.length}-scene HD Cinematic AI Video taiyar kiya gaya hai.`,
        englishSummary: storyboard?.englishSummary || `${durationLabel} multi-scene cinematic AI video (${processedScenes.length} scenes) generated for: "${videoPrompt}"`,
        sceneBreakdown: processedScenes,
        mode: mode || 'text-to-video',
        hasReplicateVideo: !!realMp4VideoUrl
      }
    });

  } catch (error: any) {
    console.error("API Route General Error:", error);
    return NextResponse.json({
      success: false,
      error: error?.message || "Internal server error"
    }, { status: 500 });
  }
}


