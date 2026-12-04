import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { User, Activity, Calendar, Award, AlertTriangle, CheckCircle, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { loadResults, computeHealthScore } from '../analysisStore';

// Map a severity level to a bar percentage and colour class
function defToBar(severity) {
    return severity === 'warning'
        ? { pct: 28, barColor: 'bg-rose-500', label: 'Low', textColor: 'text-rose-600' }
        : { pct: 48, barColor: 'bg-amber-400', label: 'Borderline', textColor: 'text-amber-600' };
}

const SCAN_META = {
    tongue: { emoji: '👅', label: 'Tongue Analysis' },
    nail:   { emoji: '💅', label: 'Nail Analysis' },
    leftEye:  { emoji: '👁️', label: 'Left Eye Analysis' },
    rightEye: { emoji: '👁️', label: 'Right Eye Analysis' },
};

export default function Dashboard({ user }) {
    const navigate = useNavigate();
    const results = useMemo(() => loadResults(), []);
    const healthScore = useMemo(() => computeHealthScore(results), [results]);

    const displayUser = {
        name: user?.name || 'Alex Doe',
        email: user?.email || 'alex@example.com',
        joinDate: 'March 2026',
    };

    const scanKeys = Object.keys(results);
    const hasScan = scanKeys.length > 0;

    // Build Recent Activity entries from real results
    const activities = hasScan
        ? scanKeys.map((key) => {
              const r = results[key];
              const meta = SCAN_META[key] || { emoji: '🔬', label: key };
              const firstDef = r.deficiencies?.[0];
              const when = r.scannedAt
                  ? new Date(r.scannedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                  : 'Today';
              return {
                  type: `${meta.emoji} ${meta.label}`,
                  result: firstDef ? `${firstDef.vitamin} — ${firstDef.level}` : 'No critical deficiency',
                  date: when,
                  improvement: r.improvements?.split('.')[0] || 'Follow dietary recommendations',
              };
          })
        : [
              { type: '👅 Tongue Analysis', result: 'No scan yet', date: '—', improvement: 'Upload a tongue image to start' },
              { type: '💅 Nail Analysis',   result: 'No scan yet', date: '—', improvement: 'Upload a nail image to start' },
              { type: '👁️ Eye Analysis',   result: 'No scan yet', date: '—', improvement: 'Upload eye images to start' },
          ];

    // Build health bars from real deficiencies across all scans
    const allDefs = scanKeys.flatMap((key) =>
        (results[key]?.deficiencies || []).map((d) => ({ ...d, source: SCAN_META[key]?.label || key }))
    );

    // Deduplicate by vitamin name, keep worst severity
    const deduped = Object.values(
        allDefs.reduce((acc, d) => {
            if (!acc[d.vitamin] || d.severity === 'warning') acc[d.vitamin] = d;
            return acc;
        }, {})
    ).slice(0, 5);

    return (
        <div className="w-full max-w-6xl mx-auto flex flex-col gap-8 pb-12">
            {/* Profile Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel p-10 rounded-3xl flex flex-col md:flex-row gap-6 items-center md:items-start justify-between relative overflow-hidden bg-white"
            >
                <div className="absolute right-0 top-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none translate-x-1/2 -translate-y-1/2" />
                <div className="flex items-center gap-6 relative z-10">
                    <div className="w-24 h-24 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center shadow-sm">
                        <User className="w-10 h-10 text-slate-400" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 mb-1">Hello, {displayUser.name}</h1>
                        <p className="text-slate-500 font-medium mb-3">{displayUser.email}</p>
                        <div className="flex gap-4 flex-wrap">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-slate-600 border border-slate-200">
                                <Calendar className="w-3.5 h-3.5" /> Joined {displayUser.joinDate}
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 border border-orange-200 text-xs font-bold text-orange-700">
                                <Award className="w-3.5 h-3.5" /> {scanKeys.length} Scan{scanKeys.length !== 1 ? 's' : ''} Completed
                            </span>
                            {!hasScan && (
                                <button
                                    onClick={() => navigate('/upload')}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 text-white text-xs font-bold shadow-md hover:scale-105 transition-all"
                                >
                                    <Sparkles className="w-3.5 h-3.5" /> Start Your First Scan
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {/* Recent Activity */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="col-span-1 md:col-span-2 glass-panel p-8 rounded-3xl bg-white"
                >
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-orange-50 rounded-lg border border-orange-100">
                            <Activity className="w-6 h-6 text-orange-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900">Recent Scan Activity</h2>
                    </div>

                    <div className="flex flex-col gap-4">
                        {activities.map((activity, i) => (
                            <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-orange-200 hover:shadow-sm transition-all">
                                <div>
                                    <h4 className="font-bold text-slate-800">{activity.type}</h4>
                                    <p className="text-sm font-medium text-slate-500 mt-1">{activity.result}</p>
                                </div>
                                <div className="mt-4 sm:mt-0 text-left sm:text-right">
                                    <div className="text-xs font-semibold text-slate-400 mb-2">{activity.date}</div>
                                    <div className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1.5 rounded-md inline-block border border-emerald-200 max-w-[200px] text-right">
                                        {activity.improvement}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Health Status */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-panel p-8 rounded-3xl flex flex-col justify-between bg-white"
                >
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 mb-8">Current Health Status</h2>

                        {hasScan ? (
                            <>
                                <div className="flex items-end gap-2 mb-8">
                                    <span className="text-6xl font-black text-orange-500 tracking-tight">{healthScore}</span>
                                    <span className="text-slate-400 mb-2 font-bold text-lg">/ 100</span>
                                </div>

                                {/* Real deficiency bars */}
                                <div className="space-y-5">
                                    {deduped.length > 0 ? deduped.map((def, i) => {
                                        const bar = defToBar(def.severity);
                                        return (
                                            <div key={i}>
                                                <div className="flex justify-between text-sm mb-1.5 font-bold">
                                                    <span className="text-slate-700 truncate max-w-[130px]">{def.vitamin}</span>
                                                    <span className={bar.textColor}>{bar.label}</span>
                                                </div>
                                                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${bar.pct}%` }}
                                                        transition={{ delay: 0.4 + i * 0.1, duration: 0.8 }}
                                                        className={`${bar.barColor} h-full rounded-full`}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    }) : (
                                        <div className="flex items-center gap-2 text-emerald-600">
                                            <CheckCircle className="w-5 h-5" />
                                            <span className="font-bold text-sm">No critical deficiencies found</span>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-8 text-center text-slate-400">
                                <AlertTriangle className="w-10 h-10 mb-3 opacity-40" />
                                <p className="font-bold text-sm leading-relaxed">Complete your scans to see your personalised health score here.</p>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={() => navigate('/report')}
                        className="w-full py-4 mt-8 bg-slate-50 hover:bg-orange-50 border-2 border-slate-200 hover:border-orange-200 rounded-xl text-sm font-bold text-slate-700 hover:text-orange-700 transition-colors"
                    >
                        {hasScan ? 'Generate Detailed Report' : 'Start a Scan First'}
                    </button>
                </motion.div>
            </div>
        </div>
    );
}
