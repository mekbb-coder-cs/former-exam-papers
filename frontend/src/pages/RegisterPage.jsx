import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import api from '../api';
import AuthBackground from '../components/AuthBackground';

export default function RegisterPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Taker');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/register', { phoneNumber, password, role });
      localStorage.setItem('access_token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to register');
      setLoading(false);
    }
  };

  return (
    <AuthBackground>
      {/* Left Side: Welcome Text */}
      <div className="w-full md:w-1/2 flex flex-col justify-center space-y-6 hidden md:flex">
        <div className="flex items-center gap-2 mb-4">
          <div className="flex gap-1">
            <div className="w-3 h-8 bg-white rounded-sm"></div>
            <div className="w-3 h-8 bg-white/70 rounded-sm mt-2"></div>
          </div>
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-2">Join Us!</h1>
        <div className="w-12 h-1 bg-white/50 rounded-full mb-4"></div>
        <p className="text-white/60 text-sm max-w-xs leading-relaxed">
          Create an account to start exploring and sharing exams in the BookStar Marketplace.
        </p>
      </div>

      {/* Right Side: Glassmorphism Register Card */}
      <div className="w-full md:w-[400px] bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl relative">
        <h2 className="text-3xl font-bold text-center mb-6 tracking-wide">Register</h2>
        
        {error && <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded-xl text-sm mb-4">{error}</div>}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/80 mb-2 uppercase tracking-wider">Phone Number</label>
            <input 
              type="tel"
              className="w-full px-5 py-3 rounded-full bg-white/10 border border-transparent focus:border-white/30 focus:bg-white/20 outline-none text-white placeholder-white/30 transition-all"
              placeholder="09XXXXXXXX"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/80 mb-2 uppercase tracking-wider">Password</label>
            <input 
              type="password"
              className="w-full px-5 py-3 rounded-full bg-white/10 border border-transparent focus:border-white/30 focus:bg-white/20 outline-none text-white placeholder-white/30 transition-all tracking-widest"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/80 mb-2 uppercase tracking-wider">I am a</label>
            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => setRole('Taker')}
                className={`flex-1 py-2 rounded-full border text-sm font-bold transition-all ${role === 'Taker' ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white border-transparent' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'}`}
              >
                Student
              </button>
              <button 
                type="button"
                onClick={() => setRole('Sharer')}
                className={`flex-1 py-2 rounded-full border text-sm font-bold transition-all ${role === 'Sharer' ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white border-transparent' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'}`}
              >
                Seller
              </button>
            </div>
          </div>
          
          <button type="submit" disabled={loading} className="w-full py-3 mt-4 rounded-full bg-gradient-to-r from-orange-500 to-pink-500 text-white font-bold tracking-wide shadow-lg shadow-pink-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Account'}
          </button>
        </form>

        <p className="text-white/50 text-xs text-center mt-6">
          Already have an account? <Link to="/login" className="text-white hover:text-pink-400 font-bold ml-1 transition-colors">Sign In</Link>
        </p>
      </div>
    </AuthBackground>
  );
}
