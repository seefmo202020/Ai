import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  GitBranch,
  Rocket,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';

interface DeployGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeployGuideModal: React.FC<DeployGuideModalProps> = ({ isOpen, onClose }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  const gitCommands = `git init
git add .
git commit -m "Launch ARENA.AI Zero-API Visual Studio"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/arena-ai-studio.git
git push -u origin main`;

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#121216] border border-white/15 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-l from-violet-950/60 via-zinc-900 to-zinc-900 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center">
              <Rocket className="w-5 h-5 text-violet-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                جاهز للنشر على GitHub & Vercel (بدون أي API Key)
              </h3>
              <p className="text-xs text-zinc-400">
                تم تصميم الموقع ليعمل مباشرة بنسبة 100% بمجرد رفعه بدون أي إعدادات معقدة
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Status Banner */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-emerald-100">
              <strong className="font-bold text-emerald-300 block mb-0.5">
                لا حاجة لمفاتيح API أو متغيرات بيئة (Zero Environment Variables):
              </strong>
              الموقع متصل بمحركات توليد مفتوحة ومجانية (Keyless FLUX & Turbo Engines) بالإضافة إلى محرك معالجة الصور المرجعية وتحريك الفيديو داخل المتصفح (Client-Side Canvas & WebM Engine).
            </div>
          </div>

          {/* Step 1: GitHub */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-zinc-200" />
                الخطوة 1: رفع الكود على حسابك في GitHub
              </span>
              <button
                type="button"
                onClick={() => handleCopy(gitCommands, 1)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition cursor-pointer"
              >
                {copiedIndex === 1 ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">تم النسخ!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ الأوامر</span>
                  </>
                )}
              </button>
            </div>
            <pre
              dir="ltr"
              className="p-3.5 rounded-xl bg-zinc-950 border border-white/10 text-xs font-mono-tech text-violet-200 overflow-x-auto leading-relaxed"
            >
              {gitCommands}
            </pre>
          </div>

          {/* Step 2: Vercel */}
          <div className="space-y-2.5">
            <span className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              الخطوة 2: الربط مع Vercel في 30 ثانية
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-zinc-900/90 border border-white/10">
                <span className="font-mono-tech text-violet-400 font-bold block mb-1">
                  01. Import Repo
                </span>
                <p className="text-zinc-300">
                  افتح موقع <strong>vercel.com</strong> واضغط على <strong>Add New Project</strong> ثم اختر المستودع من GitHub.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900/90 border border-white/10">
                <span className="font-mono-tech text-cyan-400 font-bold block mb-1">
                  02. Zero Config
                </span>
                <p className="text-zinc-300">
                  سيتعرف Vercel تلقائياً على إعدادات <strong>Vite + React</strong>. لا تضف أي Environment Variables.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900/90 border border-white/10">
                <span className="font-mono-tech text-emerald-400 font-bold block mb-1">
                  03. Click Deploy
                </span>
                <p className="text-zinc-300">
                  اضغط <strong>Deploy</strong> وخلال أقل من دقيقة ستحصل على رابط موقعك المباشر مجاناً!
                </p>
              </div>
            </div>
          </div>

          {/* Checklist */}
          <div className="p-3.5 rounded-xl bg-zinc-900/50 border border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              توليد صور بالذكاء الاصطناعي بدون API
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              رفع وتحليل صور مرجعية
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              توليد وتحميل فيديو WebM
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-zinc-950 border-t border-white/10 flex items-center justify-between">
          <a
            href="https://vercel.com/new"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 font-medium"
          >
            <span>فتح لوحة Vercel</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition cursor-pointer"
          >
            فهمت، العودة للأرينا
          </button>
        </div>
      </div>
    </div>
  );
};
