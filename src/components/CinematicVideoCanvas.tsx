import React, { useEffect, useRef, useState } from 'react';
import { Download, Film, Pause, Play, Sparkles } from 'lucide-react';
import { VideoMotionPreset } from '../types/arena';

interface CinematicVideoCanvasProps {
  imageUrl: string;
  fallbackUrl?: string;
  motionPreset: VideoMotionPreset;
  accentColor: string;
  referenceUrl?: string | null;
  referenceStrength?: number;
  isPlayingProp?: boolean;
  aspectRatioClass?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

export const CinematicVideoCanvas: React.FC<CinematicVideoCanvasProps> = ({
  imageUrl,
  fallbackUrl,
  motionPreset,
  accentColor,
  referenceUrl,
  referenceStrength = 50,
  isPlayingProp = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(isPlayingProp);
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [refImg, setRefImg] = useState<HTMLImageElement | null>(null);

  // Load main AI generated image (with automatic fallback)
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (active) setLoadedImg(img);
    };
    img.onerror = () => {
      if (fallbackUrl && active) {
        const fb = new Image();
        fb.crossOrigin = 'anonymous';
        fb.onload = () => {
          if (active) setLoadedImg(fb);
        };
        fb.src = fallbackUrl;
      }
    };
    img.src = imageUrl;
    return () => {
      active = false;
    };
  }, [imageUrl, fallbackUrl]);

  // Load optional reference image for subtle style/color overlay in remix mode
  useEffect(() => {
    if (!referenceUrl) {
      setRefImg(null);
      return;
    }
    const rImg = new Image();
    rImg.crossOrigin = 'anonymous';
    rImg.onload = () => setRefImg(rImg);
    rImg.src = referenceUrl;
  }, [referenceUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImg) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = (canvas.width = 720);
    const h = (canvas.height = 540);

    // Initialize atmospheric particles
    const particleColors = [accentColor, '#FFFFFF', '#38BDF8', '#F43F5E', '#FDE047'];
    const particles: Particle[] = Array.from({ length: 38 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.9,
      vy: -0.3 - Math.random() * 0.8,
      size: 1.5 + Math.random() * 3.5,
      alpha: 0.25 + Math.random() * 0.65,
      color: particleColors[i % particleColors.length],
    }));

    let animId = 0;
    let startTime = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = (now - startTime) / 1000;

      ctx.clearRect(0, 0, w, h);

      // Compute camera motion transform based on preset
      let scale = 1.12;
      let offsetX = 0;
      let offsetY = 0;
      let rot = 0;

      if (motionPreset === 'depth-zoom') {
        scale = 1.14 + Math.sin(elapsed * 0.85) * 0.09;
        offsetX = Math.cos(elapsed * 0.5) * 14;
        offsetY = Math.sin(elapsed * 0.5) * 10;
      } else if (motionPreset === 'cinematic-pan') {
        scale = 1.18;
        offsetX = Math.sin(elapsed * 0.65) * 34;
        offsetY = Math.cos(elapsed * 0.4) * 12;
      } else if (motionPreset === 'cyber-particles') {
        scale = 1.12 + Math.sin(elapsed * 1.2) * 0.05;
        offsetX = Math.sin(elapsed * 0.9) * 16;
        rot = Math.sin(elapsed * 0.4) * 0.012;
      } else {
        // dreamy-float
        scale = 1.15 + Math.cos(elapsed * 0.7) * 0.06;
        offsetX = Math.sin(elapsed * 0.55) * 20;
        offsetY = Math.cos(elapsed * 0.75) * 18;
        rot = Math.sin(elapsed * 0.35) * 0.015;
      }

      ctx.save();
      ctx.translate(w / 2 + offsetX, h / 2 + offsetY);
      ctx.rotate(rot);
      ctx.scale(scale, scale);

      // Cover-fit image drawing
      const imgAspect = loadedImg.width / loadedImg.height;
      const canvasAspect = w / h;
      let drawW = w;
      let drawH = h;
      if (imgAspect > canvasAspect) {
        drawH = h;
        drawW = h * imgAspect;
      } else {
        drawW = w;
        drawH = w / imgAspect;
      }

      ctx.drawImage(loadedImg, -drawW / 2, -drawH / 2, drawW, drawH);

      // Optional subtle reference image blend if reference image is active
      if (refImg && referenceStrength > 60) {
        ctx.globalAlpha = ((referenceStrength - 50) / 100) * 0.22;
        ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(refImg, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }

      ctx.restore();

      // Dynamic volumetric light flare sweep
      const flareX = ((Math.sin(elapsed * 0.6) + 1) / 2) * w;
      const flareGrad = ctx.createRadialGradient(flareX, h * 0.25, 10, flareX, h * 0.25, w * 0.55);
      flareGrad.addColorStop(0, `${accentColor}38`);
      flareGrad.addColorStop(0.5, `${accentColor}12`);
      flareGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = flareGrad;
      ctx.fillRect(0, 0, w, h);

      // Floating cinematic particles
      for (const p of particles) {
        if (isPlaying) {
          p.x += p.vx + Math.sin(elapsed + p.y * 0.02) * 0.3;
          p.y += p.vy;
          if (p.y < -10) p.y = h + 10;
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(elapsed * 2 + p.x));
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Subtle anamorphic cinema bars & timecode HUD
      ctx.fillStyle = 'rgba(9, 9, 11, 0.45)';
      ctx.fillRect(0, 0, w, 18);
      ctx.fillRect(0, h - 18, w, 18);

      if (isPlaying) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [loadedImg, refImg, motionPreset, accentColor, isPlaying, referenceStrength]);

  const handleExportVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecording) return;

    try {
      setIsRecording(true);
      setIsPlaying(true);
      setRecordProgress(10);

      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `arena-ai-video-${Date.now()}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        setIsRecording(false);
        setRecordProgress(0);
      };

      recorder.start();

      // Record a 3.5-second smooth loop
      const interval = setInterval(() => {
        setRecordProgress((prev) => Math.min(95, prev + 25));
      }, 800);

      setTimeout(() => {
        clearInterval(interval);
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      }, 3500);
    } catch {
      setIsRecording(false);
    }
  };

  return (
    <div className="relative w-full h-full group/video overflow-hidden bg-zinc-950 flex items-center justify-center">
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover"
      />

      {/* Live AI Motion Video Badge */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-violet-500/40 text-[11px] font-medium text-violet-200 shadow-lg">
        <Film className="w-3.5 h-3.5 text-violet-400 animate-pulse" />
        <span>فيديو سينمائي متحرك • 60FPS</span>
      </div>

      {/* Interactive Video Controls on Hover */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between opacity-95 sm:opacity-0 group-hover/video:opacity-100 transition-opacity duration-200 pointer-events-none">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsPlaying((p) => !p);
          }}
          className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 hover:bg-zinc-800 text-zinc-100 border border-white/10 text-xs font-medium backdrop-blur-md shadow-lg transition cursor-pointer"
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 text-amber-400" />
              <span>إيقاف مؤقت</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-emerald-400" />
              <span>تشغيل الحركة</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleExportVideo();
          }}
          disabled={isRecording}
          className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600/90 hover:bg-violet-500 disabled:opacity-60 text-white border border-violet-400/30 text-xs font-medium backdrop-blur-md shadow-lg transition cursor-pointer"
        >
          {isRecording ? (
            <>
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>جاري تصدير الفيديو {recordProgress}%...</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" />
              <span>تحميل فيديو WebM</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
