import { motion } from 'framer-motion';
import { Activity, Camera, HeartPulse, Sparkles, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home({ isAuthenticated }) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center w-full">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="max-w-3xl flex flex-col items-center"
            >
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-50 border border-blue-200 text-sm font-semibold text-blue-700 mb-8 shadow-sm">
                    <Sparkles className="w-4 h-4" />
                    <span>AI-Powered Health Analysis</span>
                </div>

                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 leading-tight">
                    Unlock the Secrets of <br /> Your <span className="text-gradient">Health</span>
                </h1>

                <p className="text-lg md:text-xl text-slate-600 mb-10 max-w-2xl leading-relaxed">
                    Upload snapshots of your tongue, eyes, or nails, and let our advanced AI
                    detect potential vitamin deficiencies instantly. Take control of your nutrition.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                    <Link to="/upload" className="glass-button flex items-center justify-center gap-2 text-lg px-8 py-4">
                        <Camera className="w-5 h-5" />
                        Analyze Now
                    </Link>
                    {!isAuthenticated && (
                        <Link to="/register" className="bg-white border-2 border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 flex items-center justify-center gap-2 text-lg px-8 py-4 rounded-xl transition-all font-bold shadow-sm">
                            Create Account
                            <ChevronRight className="w-5 h-5 opacity-70" />
                        </Link>
                    )}
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 1 }}
                className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl"
            >
                {[
                    { icon: Activity, title: 'Instant Detection', desc: 'Get accurate results in seconds using state-of-the-art computer vision.', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
                    { icon: HeartPulse, title: 'Actionable Advice', desc: 'Receive tailored dietary recommendations and supplement suggestions.', color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-100' },
                    { icon: Sparkles, title: 'Track Progress', desc: 'Monitor your improvements over time through a detailed personal dashboard.', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
                ].map((feature, i) => (
                    <div key={i} className="glass-panel p-8 rounded-2xl flex flex-col items-start text-left hover:scale-[1.02] transition-transform duration-300">
                        <div className={`w-14 h-14 rounded-2xl ${feature.bg} ${feature.border} border flex items-center justify-center mb-6 shadow-sm`}>
                            <feature.icon className={`w-7 h-7 ${feature.color}`} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                        <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
                    </div>
                ))}
            </motion.div>
        </div>
    );
}
