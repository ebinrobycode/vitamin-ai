import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Auth({ defaultMode = 'login', setAuth }) {
    const [isLogin, setIsLogin] = useState(defaultMode === 'login');
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const name = formData.get('name') || (isLogin ? 'User' : '');
        const email = formData.get('email');

        setAuth({ name, email });
        navigate('/');
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh]">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="w-full max-w-sm"
            >
                <div className="glass-panel p-10 rounded-3xl relative overflow-hidden">
                    <div className="absolute -top-32 -right-32 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

                    <div className="text-center mb-10 relative z-10">
                        <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center font-bold text-white shadow-xl shadow-blue-500/30 text-2xl">
                            ID
                        </div>
                        <h2 className="text-3xl font-extrabold text-slate-900 mb-2">
                            {isLogin ? 'Welcome Back' : 'Create Account'}
                        </h2>
                        <p className="text-slate-500 text-sm font-medium">
                            {isLogin ? 'Enter your details to access your dashboard' : 'Join IDENTIFY to start tracking your health'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">
                        {!isLogin && (
                            <div className="flex items-center gap-4">
                                <User className="w-6 h-6 text-slate-400 shrink-0" />
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Full Name"
                                    required
                                    className="glass-input flex-1"
                                />
                            </div>
                        )}

                        <div className="flex items-center gap-4">
                            <Mail className="w-6 h-6 text-slate-400 shrink-0" />
                            <input
                                type="email"
                                name="email"
                                placeholder="Email Address"
                                required
                                className="glass-input flex-1"
                            />
                        </div>

                        <div className="flex items-center gap-4">
                            <Lock className="w-6 h-6 text-slate-400 shrink-0" />
                            <input
                                type="password"
                                placeholder="Password"
                                required
                                className="glass-input flex-1"
                            />
                        </div>

                        <button type="submit" className="glass-button w-full mt-2 flex justify-center items-center gap-2 group text-lg">
                            {isLogin ? 'Sign In' : 'Register'}
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </form>

                    <div className="mt-8 relative z-10 text-center">
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-slate-500 hover:text-blue-600 transition-colors text-sm font-bold"
                        >
                            {isLogin ? "Don't have an account? Register" : "Already have an account? Sign In"}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
