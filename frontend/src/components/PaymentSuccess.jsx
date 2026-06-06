import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Download, Home, Loader2 } from 'lucide-react';
import api from '../api';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const outTradeNo = searchParams.get('outTradeNo');
  
  const [status, setStatus] = useState('verifying'); // verifying, success, failed
  
  useEffect(() => {
    // In reality, poll the backend to check if the Telebirr webhook updated the order to COMPLETED
    const verifyPayment = async () => {
      try {
        // Mocking the polling process
        setTimeout(() => {
          setStatus('success');
        }, 2000);
      } catch (error) {
        setStatus('failed');
      }
    };
    
    if (outTradeNo) {
      verifyPayment();
    } else {
      setStatus('failed');
    }
  }, [outTradeNo]);

  const handleDownload = () => {
    // Implement secure download logic
    // window.open(`${api.defaults.baseURL}/exams/download/${outTradeNo}`, '_blank');
    alert('File download simulated successfully!');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] animate-in zoom-in duration-500 text-center px-4">
      
      {status === 'verifying' && (
        <>
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Verifying Payment...</h2>
          <p className="text-gray-500">Please wait while we confirm with Telebirr.</p>
        </>
      )}

      {status === 'success' && (
        <>
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6 text-success">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
          <p className="text-gray-500 mb-8">Your transaction was completed successfully. You can now download your exam.</p>
          
          <div className="w-full space-y-3">
            <button 
              onClick={handleDownload}
              className="btn-primary bg-success hover:bg-green-600 w-full flex justify-center py-4 text-lg border-0"
            >
              <Download className="w-6 h-6" />
              Download Exam PDF
            </button>
            <button 
              onClick={() => navigate('/')}
              className="w-full py-3 text-gray-600 font-medium hover:bg-gray-100 rounded-xl transition-colors flex items-center justify-center gap-2 border-0 bg-transparent"
            >
              <Home className="w-5 h-5" />
              Return Home
            </button>
          </div>
        </>
      )}

      {status === 'failed' && (
        <>
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6 text-error">
            <div className="w-12 h-12 text-center leading-[48px] text-4xl font-bold">!</div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Failed</h2>
          <p className="text-gray-500 mb-8">We couldn't verify your transaction. If money was deducted, it will be refunded.</p>
          
          <button 
            onClick={() => navigate('/')}
            className="w-full py-3 bg-gray-900 text-white font-medium rounded-xl transition-colors border-0"
          >
            Try Again
          </button>
        </>
      )}
    </div>
  );
}
