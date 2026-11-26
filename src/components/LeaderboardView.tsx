import React from 'react';
import {
  Award,
  Clock,
  Flame,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { AIModel } from '../types/arena';

interface LeaderboardViewProps {
  models: AIModel[];
  totalUserVotes: number;
  onSelectModelForStudio: (modelId: string) => void;
  onSelectModelForComparison: (modelId: string) => void;
  onResetLeaderboard: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  models,
  totalUserVotes,
  onSelectModelForStudio,
  onSelectModelForComparison,
  onResetLeaderboard,
}) => {
  const sortedModels = [...models].sort((a, b) => b.elo - a.elo);
  const topModel = sortedModels[0];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Top Arena Summary Banner */}
      <div className="relative rounded-2xl bg-gradient-to-l from-violet-950/50 via-[#121216] to-[#121216] border border-white/10 p-6 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-semibold mb-2">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>تصنيف ARENA.AI المباشر (LMSYS Elo System)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
              لوحة الصدارة العالمية لنماذج توليد الصور والفيديو
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl">
              يتم تحديث التقييمات تلقائياً بناءً على تصويتك في المواجهات العمياء (Blind A/B Battles). جميع النماذج هنا تعمل مجاناً وبدون أي مفتاح API.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-zinc-900/90 border border-white/10 text-center">
              <span className="text-[11px] text-zinc-400 block">المتصدر الحالي</span>
              <span className="text-sm font-display font-bold text-amber-400">
                {topModel?.name}
              </span>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-zinc-900/90 border border-white/10 text-center">
              <span className="text-[11px] text-zinc-400 block">تصويتاتك في الجلسة</span>
              <span className="text-sm font-mono-tech font-bold text-emerald-400">
                {totalUserVotes} جولة
              </span>
            </div>
            <button
              type="button"
              onClick={onResetLeaderboard}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 text-xs font-medium transition cursor-pointer"
              title="إعادة ضبط النقاط للوضع الافتراضي"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط</span>
            </button>
          </div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="rounded-2xl bg-[#121216] border border-white/10 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-zinc-950/80 text-[11px] sm:text-xs text-zinc-400 font-semibold">
                <th className="py-3.5 px-4">الترتيب</th>
                <th className="py-3.5 px-4">نموذج الذكاء الاصطناعي</th>
                <th className="py-3.5 px-4">نقاط ELO</th>
                <th className="py-3.5 px-4">نسبة الفوز</th>
                <th className="py-3.5 px-4 hidden md:table-cell">فوز / خسارة / تعادل</th>
                <th className="py-3.5 px-4 hidden sm:table-cell">متوسط السرعة</th>
                <th className="py-3.5 px-4 hidden lg:table-cell">نقاط القوة</th>
                <th className="py-3.5 px-4 text-left">تجربة النموذج</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-xs sm:text-sm">
              {sortedModels.map((model, index) => {
                const rank = index + 1;
                const winRate =
                  model.totalVotes > 0
                    ? Math.round((model.wins / model.totalVotes) * 100)
                    : 50;

                return (
                  <tr
                    key={model.id}
                    className="hover:bg-white/[0.02] transition-colors group"
                  >
                    {/* Rank */}
                    <td className="py-4 px-4 font-mono-tech font-bold">
                      {rank === 1 ? (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/50 text-amber-300">
                          🥇
                        </span>
                      ) : rank === 2 ? (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-zinc-300/20 border border-zinc-300/40 text-zinc-200">
                          🥈
                        </span>
                      ) : rank === 3 ? (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-700/25 border border-amber-600/40 text-amber-400">
                          🥉
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-zinc-900 text-zinc-400 border border-white/5">
                          #{rank}
                        </span>
                      )}
                    </td>

                    {/* Model Info */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-9 rounded-full shrink-0"
                          style={{ backgroundColor: model.accentColor }}
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display font-bold text-white text-sm sm:text-base">
                              {model.name}
                            </span>
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-white/10">
                              {model.badgeAr}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-0.5">
                            <span>{model.provider}</span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1 text-emerald-400">
                              <ShieldCheck className="w-3 h-3" />
                              مجاني بدون API
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* ELO Rating */}
                    <td className="py-4 px-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-500/15 border border-violet-500/30 font-mono-tech font-bold text-violet-200">
                        <Flame className="w-3.5 h-3.5 text-violet-400" />
                        <span>{model.elo}</span>
                      </div>
                    </td>

                    {/* Win Rate Bar */}
                    <td className="py-4 px-4">
                      <div className="w-28">
                        <div className="flex justify-between text-[11px] font-mono-tech mb-1">
                          <span className="text-emerald-400 font-semibold">{winRate}%</span>
                          <span className="text-zinc-500">{model.totalVotes} صوت</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${winRate}%`,
                              backgroundColor: model.accentColor,
                            }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* W / L / T */}
                    <td className="py-4 px-4 hidden md:table-cell font-mono-tech text-xs">
                      <span className="text-emerald-400">{model.wins}W</span>
                      <span className="text-zinc-600 mx-1">/</span>
                      <span className="text-rose-400">{model.losses}L</span>
                      <span className="text-zinc-600 mx-1">/</span>
                      <span className="text-amber-400">{model.ties}T</span>
                    </td>

                    {/* Avg Speed */}
                    <td className="py-4 px-4 hidden sm:table-cell font-mono-tech text-xs text-zinc-300">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-zinc-900 border border-white/5">
                        <Clock className="w-3 h-3 text-cyan-400" />
                        {model.avgSpeedSec}s
                      </span>
                    </td>

                    {/* Strengths */}
                    <td className="py-4 px-4 hidden lg:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {model.strengthsAr.map((st, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-zinc-900 border border-white/5 text-[11px] text-zinc-300"
                          >
                            {st}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Quick Actions */}
                    <td className="py-4 px-4 text-left">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectModelForComparison(model.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/10 text-xs font-medium transition cursor-pointer"
                          title="مقارنة هذا النموذج ضد نموذج آخر"
                        >
                          <Swords className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="hidden sm:inline">مقارنة</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectModelForStudio(model.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition cursor-pointer shadow-sm"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>توليد به</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Zero-API Architecture Explanation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#121216] border border-white/10">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-3">
            <Zap className="w-4 h-4 text-emerald-400" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">
            بدون مفاتيح API نهائياً (Zero-API Key)
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            مثل منصة LMSYS Arena تماماً، لا تحتاج لإنشاء حسابات أو إدخال أي مفتاح API. جميع النماذج متصلة وجاهزة للتوليد المباشر.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#121216] border border-white/10">
          <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center mb-3">
            <Award className="w-4 h-4 text-violet-400" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">
            مواجهات عمياء عادلة (Blind A/B Testing)
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            في وضع المواجهة العمياء، يتم إخفاء اسم النموذجين حتى تصوّت للصورة أو الفيديو الأفضل، ثم تُكشف الهوية وتُحدث نقاط Elo.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#121216] border border-white/10">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center mb-3">
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">
            جاهز لـ GitHub و Vercel بنقرة واحدة
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            يعمل بالكامل كتطبيق ويب حديث (Client-Side Studio) يمكن رفعه على GitHub وتشغيله على Vercel فوراً دون إعداد أي خادم أو قواعد بيانات.
          </p>
        </div>
      </div>
    </div>
  );
};
