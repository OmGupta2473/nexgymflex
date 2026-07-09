import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export const AuthScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const { signIn, signUp, forgotPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    if (isForgotPassword) {
      const { error } = await forgotPassword(email);
      setLoading(false);
      if (error) {
        setErrorMsg(error.message);
      } else {
        setErrorMsg('Success! Please check your email for a password reset link.');
      }
      return;
    }

    const { error } = isSignUp 
      ? await signUp(email, password)
      : await signIn(email, password);

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      if (isSignUp) {
        setErrorMsg('Success! Please check your email to verify your account.');
      } else {
        onComplete();
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-zinc-50 font-sans flex flex-col items-center justify-center p-6 selection:bg-[#EEFF00] selection:text-black">
      <div className="w-full max-w-sm bg-[#0C0C0D] border border-zinc-800 rounded-lg p-8 flex flex-col items-center">
        <div className="w-12 h-12 bg-[#EEFF00] rounded-sm mb-6 flex items-center justify-center shadow-[0_0_20px_rgba(238,255,0,0.2)]">
          <span className="text-black font-black text-xl font-mono tracking-tighter">GF</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight mb-2 text-center text-zinc-100">
          {isForgotPassword ? 'Reset Password' : (isSignUp ? 'Create Account' : 'Owner Access')}
        </h1>
        <p className="text-zinc-400 text-sm mb-8 text-center px-4">
          {isForgotPassword ? 'Enter your email to receive a reset link.' : (isSignUp ? 'Register to manage your facility.' : 'Authenticate to manage your facility infrastructure.')}
        </p>

        {errorMsg && (
          <div className={`w-full mb-6 text-xs font-mono p-3 border rounded-sm ${errorMsg.includes('Success') ? 'bg-green-500/10 border-green-500/50 text-green-400' : 'bg-red-500/10 border-red-500/50 text-red-400'}`}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-zinc-500 mb-2">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-sm px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:border-[#EEFF00] focus:ring-1 focus:ring-[#EEFF00] transition-colors placeholder:text-zinc-600"
              placeholder="admin@gymflex.in"
            />
          </div>
          
          {!isForgotPassword && (
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-zinc-500 mb-2">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-sm px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:border-[#EEFF00] focus:ring-1 focus:ring-[#EEFF00] transition-colors placeholder:text-zinc-600"
                placeholder="••••••••"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 py-3.5 px-4 bg-zinc-900 border border-zinc-800 hover:border-[#EEFF00] hover:bg-[#EEFF00] hover:text-black text-zinc-300 text-xs font-mono font-bold tracking-widest uppercase transition-all duration-200 flex items-center justify-center gap-3 rounded-sm group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (isForgotPassword ? 'Send Reset Link' : (isSignUp ? 'Register' : 'Sign In'))}
          </button>
        </form>

        <div className="mt-6 flex flex-col items-center gap-2">
          {!isForgotPassword && (
            <button 
              onClick={() => { setIsForgotPassword(true); setErrorMsg(''); }}
              className="text-xs text-zinc-500 hover:text-zinc-300 font-mono transition-colors"
            >
              Forgot your password?
            </button>
          )}
          
          <button 
            onClick={() => { 
              setIsForgotPassword(false); 
              setIsSignUp(!isSignUp); 
              setErrorMsg(''); 
            }}
            className="text-xs text-zinc-500 hover:text-zinc-300 font-mono transition-colors"
          >
            {isForgotPassword 
              ? 'Back to login' 
              : (isSignUp ? 'Already have an account? Sign In' : 'Need an account? Register')}
          </button>
        </div>
      </div>
    </div>
  );
};
