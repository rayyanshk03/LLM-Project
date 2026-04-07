import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Sparkles, Eye, EyeOff, GraduationCap, User, X, Info, Calendar } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [dob, setDob] = useState('');
  const [role, setRole] = useState<'student' | 'professor'>('student');
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, signup, user, isProfessor } = useAuth();

  if (user) {
    return <Navigate to={isProfessor ? "/professor" : "/dashboard"} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isSignup) {
        await signup(username, password, role);
      } else {
        await login(username, password);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center overflow-hidden font-sans bg-[#f0f0f0]">
      {/* Background with blurred dynamic elements */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 p-4 opacity-30">
          {[...Array(24)].map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "rounded-3xl bg-white shadow-sm transition-all duration-1000",
                i % 4 === 0 ? "h-64" : i % 4 === 1 ? "h-80" : i % 4 === 2 ? "h-72" : "h-96",
                "animate-pulse"
              )}
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
      </div>

      {/* Main Modal Container */}
      <div className="relative z-10 w-full max-w-[484px] p-4 animate-in fade-in zoom-in duration-300">
        <div className="bg-white rounded-[32px] shadow-[0_10px_40px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col">
          {/* Main Content Area */}
          <div className="px-8 pt-10 pb-8 flex flex-col items-center relative">
            {/* Close Button */}
            <button className="absolute right-6 top-6 p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
              <X className="w-6 h-6" />
            </button>

            {/* Logo */}
            <div className="w-12 h-12 bg-[#E60023] rounded-full flex items-center justify-center mb-6 shadow-lg shadow-red-100">
              <Sparkles className="w-7 h-7 text-white" />
            </div>

            {/* Content Header */}
            <h1 className="text-[32px] font-bold text-gray-900 tracking-tight mb-2 text-center">
              {isSignup ? 'Welcome to AcadAI' : 'Welcome back'}
            </h1>
            <p className="text-[16px] text-gray-600 mb-8 text-center font-medium">
              {isSignup ? 'Find new ideas to learn and grow' : 'Please log in to your account'}
            </p>

            {/* Error Message */}
            {error && (
              <div className="w-full bg-red-50 text-red-600 px-4 py-3 rounded-2xl text-sm mb-6 border border-red-100 text-center animate-shake">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="w-full space-y-4">
              {/* Username Field */}
              <div className="space-y-1.5">
                <label className="text-[14px] font-medium text-gray-800 ml-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-[14px] bg-white border-2 border-gray-200 rounded-[18px] text-[16px] text-gray-900 placeholder-gray-400 focus:border-blue-400 outline-none transition-all"
                  placeholder="Username"
                  autoFocus
                  required
                />
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <label className="text-[14px] font-medium text-gray-800 ml-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-[14px] bg-white border-2 border-gray-200 rounded-[18px] text-[16px] text-gray-900 placeholder-gray-400 focus:border-blue-400 outline-none transition-all pr-12"
                    placeholder="Create a password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1"
                  >
                    {showPassword ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
                  </button>
                </div>
                <div className="flex items-center gap-1 mt-1 ml-1">
                  <p className="text-[12px] text-gray-500 font-medium leading-tight">
                    Use 8 or more letters, numbers and symbols
                  </p>
                </div>
                <button type="button" className="flex items-center gap-1.5 mt-2 ml-1 text-gray-900 hover:text-gray-700 transition-colors">
                  <span className="text-[14px] font-bold">Password tips</span>
                  <Info className="w-4 h-4 text-gray-900" />
                </button>
              </div>

              {/* Birth Date Field (Signup Only) */}
              {isSignup && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 ml-1">
                    <label className="text-[14px] font-medium text-gray-800">Date of birth</label>
                    <Info className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="w-full px-4 py-[14px] bg-white border-2 border-gray-200 rounded-[18px] text-[16px] text-gray-900 placeholder-gray-300 focus:border-blue-400 outline-none transition-all"
                      placeholder="DD/MM/YYYY"
                    />
                    <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                  </div>
                </div>
              )}

              {/* Role Indicator / Switcher for signup */}
              {isSignup && (
                <div className="space-y-2 mt-4">
                  <label className="text-[14px] font-medium text-gray-800 ml-1">I am registering as</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('student')}
                      className={cn(
                        "flex items-center justify-center gap-2 py-3 rounded-2xl border-2 transition-all font-bold text-[14px]",
                        role === 'student'
                          ? "border-[#E60023] bg-[#fdf2f4] text-[#E60023]"
                          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 shadow-sm"
                      )}
                    >
                      <User className="w-4 h-4" />
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('professor')}
                      className={cn(
                        "flex items-center justify-center gap-2 py-3 rounded-2xl border-2 transition-all font-bold text-[14px]",
                        role === 'professor'
                          ? "border-[#E60023] bg-[#fdf2f4] text-[#E60023]"
                          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 shadow-sm"
                      )}
                    >
                      <GraduationCap className="w-4 h-4" />
                      Professor
                    </button>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#E60023] hover:bg-[#ad081b] text-white font-bold py-[14px] text-[16px] rounded-full transition-all active:scale-[0.98] mt-6 flex items-center justify-center shadow-lg shadow-red-100"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                ) : 'Continue'}
              </button>
            </form>

            {/* OR Divider */}
            <div className="w-full flex items-center gap-3 my-6">
              <div className="flex-1 h-[1px] bg-gray-200" />
              <span className="text-[14px] font-bold text-gray-900 tracking-wider">OR</span>
              <div className="flex-1 h-[1px] bg-gray-200" />
            </div>

            {/* Google Integration */}
            <button className="w-full flex items-center justify-center gap-4 py-[12px] px-4 border-2 border-gray-200 rounded-full hover:bg-gray-50 transition-all active:scale-[0.98] mb-4">
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z" fill="#EA4335"/>
              </svg>
              <span className="font-bold text-[16px] text-gray-800">Continue with Google</span>
            </button>

            {/* Terms and Links */}
            <div className="text-center w-full px-4">
              <p className="text-[12px] text-gray-500 mb-6 leading-relaxed">
                By continuing, you agree to AcadAI's <span className="font-bold text-gray-900 cursor-pointer hover:underline">Terms of Service</span> and acknowledge that you've read our <span className="font-bold text-gray-900 cursor-pointer hover:underline">Privacy Policy</span>. <span className="font-bold text-gray-900 cursor-pointer hover:underline">Notice at collection</span>.
              </p>
              
              <div className="flex flex-col items-center gap-4">
                <button
                  onClick={() => setIsSignup(!isSignup)}
                  className="text-[14px] font-bold text-gray-900 hover:underline"
                >
                  {isSignup ? 'Already a member? Log in' : 'Not on AcadAI yet? Sign up'}
                </button>
              </div>
            </div>
          </div>

          {/* Footer Integrated into Modal */}
          <div className="bg-[#efefef] py-5 px-8 flex justify-center border-t border-gray-100">
            <button className="text-[15px] font-bold text-gray-800 hover:underline">
              {isSignup ? 'Create a free professor account' : 'Join as an Educator'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
