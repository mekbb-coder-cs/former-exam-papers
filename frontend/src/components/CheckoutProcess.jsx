import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import api from '../api';

export default function CheckoutProcess() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const exam = location.state?.exam || { id, title: 'Selected Exam', price: '0.00' };
  
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!phoneNumber) return;
    
    setIsProcessing(true);
    
    try {
      const response = await api.post('/payment/initiate', {
        examId: exam.id,
        phoneNumber
      });
      
      if (response.data.toPayUrl) {
        window.location.href = response.data.toPayUrl;
      } else {
        throw new Error('No payment URL received');
      }
    } catch (error) {
      console.error('Payment initiation failed', error);
      alert('Failed to initiate payment. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-background font-sans text-foreground">
      {/* Sidebar - simplified */}
      <aside className="hidden md:flex w-64 border-r border-primary/10 bg-card flex-col flex-shrink-0">
        <div className="p-6 border-b border-primary/5">
          <h1 className="font-serif text-2xl italic">Lumina Archive</h1>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">
            Secure Checkout
          </p>
        </div>
        <div className="flex-1 p-6 flex flex-col justify-center items-center text-center">
          <div className="w-16 h-16 rounded-full bg-accent/10 grid place-items-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-accent">
              <rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>
            </svg>
          </div>
          <p className="text-xs text-muted-foreground">Complete your purchase securely via Telebirr payment gateway.</p>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-primary/10 bg-card flex items-center justify-between px-6 md:px-8 flex-shrink-0">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-accent transition-colors cursor-pointer bg-transparent border-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Archive
          </button>
          <span className="text-sm font-mono text-muted-foreground hidden sm:inline">[ CHECKOUT ]</span>
        </header>

        <div className="flex-1 overflow-auto p-6 md:p-8">
          <div className="max-w-lg mx-auto">
            <div className="mb-8">
              <h2 className="text-3xl md:text-4xl font-serif leading-tight">Secure Checkout</h2>
              <p className="text-muted-foreground mt-2">
                Review your selection and pay with Telebirr.
              </p>
            </div>

            {/* Order Summary */}
            <div className="bg-card border border-primary/10 rounded-sm p-6 mb-6">
              <div className="flex items-center justify-between border-b border-primary/5 pb-4 mb-4">
                <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Order Summary</span>
              </div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-accent/10 text-accent">
                    {exam.course_code || 'EXAM'}
                  </span>
                  <h3 className="text-sm font-bold mt-2">{exam.title}</h3>
                </div>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-primary/5">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Total</span>
                <span className="text-lg font-bold text-accent">{Number(exam.price).toFixed(2)} ETB</span>
              </div>
            </div>

            {/* Payment Form */}
            <form onSubmit={handleCheckout} className="space-y-5">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">
                  Telebirr Phone Number
                </label>
                <input 
                  type="tel"
                  placeholder="09XXXXXXXX or 07XXXXXXXX"
                  className="w-full bg-card border border-primary/10 rounded-sm py-3 px-4 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:border-accent/50 focus:ring-2 focus:ring-accent/10 transition"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                />
              </div>
              
              <button 
                type="submit" 
                disabled={isProcessing || !phoneNumber}
                className="w-full py-3 bg-primary text-primary-foreground text-sm font-semibold rounded-sm shadow-sm hover:bg-primary/90 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
                ) : (
                  'Pay with Telebirr'
                )}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground uppercase tracking-wider">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-600"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>
              Secured by Telebirr Gateway
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
