export default function AuthBackground({ children }) {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#2b0849] via-[#24063c] to-[#120220] relative overflow-hidden flex flex-col md:flex-row items-center justify-center p-6 text-white">
      
      {/* Abstract Background Shapes */}
      <div className="absolute top-[-10%] right-[-5%] w-64 h-24 bg-white/5 rounded-full transform rotate-45 blur-xl"></div>
      <div className="absolute top-[10%] right-[10%] w-72 h-20 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full transform rotate-45 border border-white/5"></div>
      <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-purple-600/10 rounded-full blur-3xl"></div>
      <div className="absolute top-[30%] left-[20%] w-32 h-32 border border-purple-400/20 rounded-full"></div>
      <div className="absolute bottom-[20%] right-[20%] w-48 h-48 border-[10px] border-purple-500/10 rounded-full"></div>
      
      {/* Layout Container */}
      <div className="relative z-10 w-full max-w-4xl flex flex-col md:flex-row items-center justify-between gap-12">
        {children}
      </div>
    </div>
  );
}
