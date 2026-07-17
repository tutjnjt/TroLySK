import React, { useState } from 'react';
import { Key, ExternalLink } from 'lucide-react';

interface ApiKeySetupProps {
  onComplete: (key: string) => void;
}

const ApiKeySetup: React.FC<ApiKeySetupProps> = ({ onComplete }) => {
  const [key, setKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (key.trim()) {
      localStorage.setItem('GEMINI_API_KEY', key.trim());
      onComplete(key.trim());
    } else {
      alert('Vui lòng nhập API Key!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white rounded-[32px] shadow-2xl p-8 animate-in fade-in zoom-in duration-300">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
            <Key className="w-8 h-8 text-blue-600 rotate-45" />
          </div>
          
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Yêu cầu xác thực API Key</h2>
          <p className="text-slate-500 mb-8 max-w-[280px]">
            Vui lòng nhập Google AI API Key để sử dụng ứng dụng.
          </p>

          <form onSubmit={handleSubmit} className="w-full space-y-6">
            <div className="text-left">
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                Google AI API Key
              </label>
              <input
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="w-full p-4 rounded-xl border border-blue-100 bg-blue-50/30 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-slate-700 font-mono"
                placeholder="••••••••••••••••••••••••••••••••••••••"
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              Lưu và Tiếp tục
            </button>
          </form>

          <a 
            href="https://aistudio.google.com/app/apikey" 
            target="_blank" 
            rel="noopener noreferrer"
            className="mt-8 flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            Làm thế nào để lấy API Key?
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default ApiKeySetup;
