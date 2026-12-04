import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, AlertTriangle, Info, ChevronLeft, Download, Apple, Waves, Sun, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { loadResults, computeHealthScore } from '../analysisStore';

const SCAN_META = {
    tongue: { label: 'Tongue', emoji: '👅' },
    nail: { label: 'Nail', emoji: '💅' },
    leftEye: { label: 'Left Eye', emoji: '👁️' },
    rightEye: { label: 'Right Eye', emoji: '👁️' },
};

// Convert a deficiency record into a report metric
function defToMetric(def, source) {
    const isWarning = def.severity === 'warning';
    return {
        name: def.vitamin,
        source,
        status: isWarning ? 'Low' : 'Borderline',
        value: isWarning ? 28 : 50,
        color: isWarning ? 'text-rose-600' : 'text-amber-600',
        bg: isWarning ? 'bg-rose-100' : 'bg-amber-100',
        bar: isWarning ? 'bg-rose-500' : 'bg-amber-500',
        description: `Deficiency detected via ${source} scan using AI visual analysis.`,
        recommendation: def.level,
        level: def.level,
    };
}

export default function Report({ user }) {
    const navigate = useNavigate();
    const results = useMemo(() => loadResults(), []);
    const hasScan = Object.keys(results).length > 0;
    const healthScore = useMemo(() => computeHealthScore(results) ?? 84, [results]);

    // Build metrics from real data
    const metrics = useMemo(() => {
        const all = [];
        for (const [key, r] of Object.entries(results)) {
            const meta = SCAN_META[key] || { label: key, emoji: '🔬' };
            (r.deficiencies || []).forEach((d) => all.push(defToMetric(d, `${meta.emoji} ${meta.label}`)));
        }
        // Deduplicate by vitamin name, keep worst
        const seen = {};
        return all.filter((m) => {
            if (seen[m.name] && m.value > seen[m.name]) return false;
            seen[m.name] = m.value;
            return true;
        });
    }, [results]);

    // All unique food recommendations
    const allFoods = useMemo(() => {
        const foods = Object.values(results).flatMap((r) => r.foods || []);
        return [...new Set(foods)].slice(0, 10);
    }, [results]);

    // Latest scan date
    const latestDate = useMemo(() => {
        const dates = Object.values(results)
            .map((r) => r.scannedAt)
            .filter(Boolean)
            .map((d) => new Date(d));
        if (!dates.length) return new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
        const latest = new Date(Math.max(...dates));
        return latest.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    }, [results]);

    const handleDownload = () => window.print();

    if (!hasScan) {
        return (
            <div className="w-full max-w-5xl mx-auto pb-20 flex flex-col items-center justify-center min-h-[60vh] text-center gap-6">
                <div className="w-20 h-20 rounded-3xl bg-orange-50 border-2 border-orange-100 flex items-center justify-center">
                    <Sparkles className="w-10 h-10 text-orange-400" />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-slate-900 mb-2">No Scans Yet</h2>
                    <p className="text-slate-500 font-medium">Complete at least one image analysis to generate your personalised report.</p>
                </div>
                <button
                    onClick={() => navigate('/upload')}
                    className="px-8 py-3.5 bg-gradient-to-r from-orange-500 to-rose-500 text-white font-black rounded-2xl shadow-lg hover:scale-105 transition-all"
                >
                    Start Your Scan →
                </button>
            </div>
        );
    }

    return (
        <div className="w-full max-w-5xl mx-auto pb-20">
            <div className="flex items-center justify-between mb-10 print:hidden">
                <Link to="/dashboard" className="flex items-center gap-2 text-slate-500 hover:text-orange-600 transition-colors font-bold text-sm">
                    <ChevronLeft className="w-4 h-4" /> Back to Dashboard
                </Link>
                <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all text-sm font-bold border border-slate-200"
                >
                    <Download className="w-4 h-4" /> Download PDF
                </button>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel rounded-3xl overflow-hidden"
            >
                {/* Header */}
                <div className="p-10 bg-gradient-to-br from-orange-500/10 to-rose-500/5 border-b border-slate-200/60">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <span className="text-xs font-black uppercase tracking-[0.2em] text-orange-600 mb-2 block">India-Tailored Health Report</span>
                            <h1 className="text-4xl font-black text-slate-900 leading-tight">Comprehensive Analysis</h1>
                            <p className="text-slate-500 font-medium mt-1">Generated for {user?.name || 'You'} • {latestDate}</p>
                        </div>
                        <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                            <div className="text-right">
                                <div className="text-xs font-bold text-slate-400 uppercase">Health Score</div>
                                <div className="text-3xl font-black text-orange-600">{healthScore}%</div>
                            </div>
                            <div className={`w-16 h-16 rounded-xl flex items-center justify-center font-black text-sm border ${healthScore >= 70 ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : healthScore >= 50 ? 'bg-amber-50 border-amber-200 text-amber-600' : 'bg-rose-50 border-rose-200 text-rose-600'}`}>
                                {healthScore >= 70 ? 'Good' : healthScore >= 50 ? 'Fair' : 'Low'}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-10 space-y-12">
                    {/* Key Insights + Recommendations */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                <ShieldCheck className="w-6 h-6 text-orange-600" /> Key Insights
                            </h3>
                            <div className="space-y-4">
                                {metrics.slice(0, 2).map((m, i) => (
                                    <div key={i} className="p-5 rounded-2xl bg-amber-50 border border-amber-100 flex gap-4">
                                        <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />
                                        <div>
                                            <h4 className="font-bold text-amber-900">{m.name} — {m.status}</h4>
                                            <p className="text-sm text-amber-800/80 mt-1 leading-relaxed">Detected via {m.source} scan. Level: {m.level}. Dietary correction recommended.</p>
                                        </div>
                                    </div>
                                ))}
                                {metrics.length === 0 && (
                                    <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100 flex gap-4">
                                        <ShieldCheck className="w-6 h-6 text-emerald-500 shrink-0" />
                                        <div>
                                            <h4 className="font-bold text-emerald-900">No Critical Deficiencies</h4>
                                            <p className="text-sm text-emerald-800/80 mt-1">Your scans look healthy. Keep up your current diet and routine.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                <Info className="w-6 h-6 text-orange-600" /> Recommendations
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col items-center text-center">
                                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mb-4 shadow-sm">
                                        <Apple className="w-6 h-6 text-rose-500" />
                                    </div>
                                    <h5 className="font-bold text-slate-800 text-sm">Indian Superfoods</h5>
                                    <p className="text-xs text-slate-500 mt-2">Add dal, palak, amla and curd to daily meals.</p>
                                </div>
                                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col items-center text-center">
                                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mb-4 shadow-sm">
                                        <Sun className="w-6 h-6 text-amber-500" />
                                    </div>
                                    <h5 className="font-bold text-slate-800 text-sm">Sun Exposure</h5>
                                    <p className="text-xs text-slate-500 mt-2">20 mins of morning sunlight for Vitamin D.</p>
                                </div>
                                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col items-center text-center">
                                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mb-4 shadow-sm">
                                        <Waves className="w-6 h-6 text-blue-500" />
                                    </div>
                                    <h5 className="font-bold text-slate-800 text-sm">Hydration</h5>
                                    <p className="text-xs text-slate-500 mt-2">Maintain 2.5L daily water intake.</p>
                                </div>
                                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col items-center text-center">
                                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mb-4 shadow-sm">
                                        <ShieldCheck className="w-6 h-6 text-indigo-500" />
                                    </div>
                                    <h5 className="font-bold text-slate-800 text-sm">Routine Check</h5>
                                    <p className="text-xs text-slate-500 mt-2">Rescan in 14–21 days to track improvement.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Combined Food Panel */}
                    {allFoods.length > 0 && (
                        <div className="p-6 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-xl shadow-orange-500/20 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                            <div className="flex items-center gap-2 mb-4 relative z-10">
                                <Apple className="w-5 h-5 text-orange-200" />
                                <h5 className="font-black text-sm uppercase tracking-wider">Recommended Indian Superfoods — All Scans</h5>
                            </div>
                            <div className="flex flex-wrap gap-2 relative z-10">
                                {allFoods.map((food, i) => (
                                    <span key={i} className="px-3 py-1.5 bg-white/20 backdrop-blur-md rounded-lg text-xs font-black border border-white/20">{food}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Detailed Breakdown per deficiency */}
                    {metrics.length > 0 && (
                        <div className="space-y-8">
                            <h3 className="text-2xl font-black text-slate-900">Nutritional Breakdown</h3>
                            <div className="space-y-10">
                                {metrics.map((metric, i) => (
                                    <div key={i} className="group">
                                        <div className="flex justify-between items-end mb-4">
                                            <div>
                                                <h4 className="text-lg font-bold text-slate-800">{metric.name}</h4>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className={`text-xs font-black uppercase tracking-widest ${metric.color}`}>Status: {metric.status}</span>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-100 px-2 py-0.5 rounded">Source: {metric.source}</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-2xl font-black text-slate-900">{metric.value}</span>
                                                <span className="text-slate-400 font-bold ml-1">/ 100</span>
                                            </div>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden mb-6">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${metric.value}%` }}
                                                transition={{ delay: 0.4 + i * 0.1, duration: 1 }}
                                                className={`${metric.bar} h-full rounded-full shadow-sm`}
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Detected Level</div>
                                                <p className="text-sm text-slate-600 leading-relaxed font-medium">{metric.level}</p>
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Description</div>
                                                <p className="text-sm text-slate-600 leading-relaxed font-medium">{metric.description}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Disclaimer */}
                    <div className="mt-16 pt-10 border-t border-slate-100 text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-slate-400 text-xs font-bold leading-normal">
                            <Info className="w-3.5 h-3.5" />
                            THIS REPORT IS GENERATED BY AI AND IS NOT A SUBSTITUTE FOR PROFESSIONAL MEDICAL ADVICE.
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
