import { useState } from 'react';
import { useAuth } from './auth-context';

type AuthMode = 'login' | 'signup';

interface AuthModalProps {
  mode: AuthMode;
  onClose: () => void;
  onSwitchMode: () => void;
  message?: string;
}

export function AuthModal({ mode, onClose, onSwitchMode, message }: AuthModalProps) {
  const { signUp, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isSignUp = mode === 'signup';

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required');
      return;
    }
    if (isSignUp && password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setError('');
    setSubmitting(true);

    const result = isSignUp
      ? await signUp(email.trim(), password, name.trim())
      : await signIn(email.trim(), password);

    setSubmitting(false);

    if (result.error) {
      setError(result.error);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose} onKeyDown={(e) => e.key === 'Escape' && onClose()} role="dialog" aria-modal="true" tabIndex={-1}>
      <div
        className="bg-[#27272a] rounded-[12px] p-[32px] w-[400px] border border-[#3f3f47]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-[#f1f5f9] text-[24px] font-['Inter:Black_Italic',sans-serif] font-black italic mb-[24px] text-center">
          {isSignUp ? 'Create Account' : 'Welcome Back'}
        </h2>
        {message && (
          <p className="text-[#9f9fa9] font-['Inter:Medium',sans-serif] text-[14px] mb-[16px] text-center">
            {message}
          </p>
        )}
        <div className="flex flex-col gap-[12px] mb-[20px]">
          {isSignUp && (
            <div>
              <label className="text-[#9f9fa9] font-['Inter:Medium',sans-serif] font-medium text-[14px] mb-[4px] block">
                Name
              </label>
              <input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#18181b] border border-[#3f3f47] rounded-[8px] px-[12px] py-[10px] text-[#f1f5f9] font-['Inter:Medium',sans-serif] text-[16px] outline-none focus:border-[#8200db] transition-colors"
              />
            </div>
          )}
          <div>
            <label className="text-[#9f9fa9] font-['Inter:Medium',sans-serif] font-medium text-[14px] mb-[4px] block">
              Email
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
              className="w-full bg-[#18181b] border border-[#3f3f47] rounded-[8px] px-[12px] py-[10px] text-[#f1f5f9] font-['Inter:Medium',sans-serif] text-[16px] outline-none focus:border-[#8200db] transition-colors"
            />
          </div>
          <div>
            <label className="text-[#9f9fa9] font-['Inter:Medium',sans-serif] font-medium text-[14px] mb-[4px] block">
              Password
            </label>
            <input
              type="password"
              placeholder={isSignUp ? 'Min. 6 characters' : 'Your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !submitting && handleSubmit()}
              className="w-full bg-[#18181b] border border-[#3f3f47] rounded-[8px] px-[12px] py-[10px] text-[#f1f5f9] font-['Inter:Medium',sans-serif] text-[16px] outline-none focus:border-[#8200db] transition-colors"
            />
          </div>
        </div>

        {error && (
          <p className="text-[#f87171] font-['Inter:Medium',sans-serif] text-[14px] mb-[16px] text-center">
            {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full bg-[#8200db] py-[10px] rounded-[8px] text-[#f8fafc] font-['Geist:Medium',sans-serif] font-medium text-[16px] cursor-pointer hover:bg-[#9a1aef] transition-colors border border-[#ad46ff] disabled:opacity-50 disabled:cursor-not-allowed mb-[16px] relative"
        >
          {submitting ? (isSignUp ? 'Creating account...' : 'Signing in...') : (isSignUp ? 'Sign Up' : 'Log In')}
        </button>

        <p className="text-[#9f9fa9] font-['Inter:Medium',sans-serif] text-[14px] text-center">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={onSwitchMode}
            className="text-[#ad46ff] hover:text-[#c77dff] cursor-pointer transition-colors"
          >
            {isSignUp ? 'Log In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  );
}
