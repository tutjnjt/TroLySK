import React, { useState } from 'react';
import { SKKNInputData, INITIAL_DATA } from './types';
import SKKNForm from './components/SKKNForm';
import SKKNResult from './components/SKKNResult';
import ApiKeySetup from './components/ApiKeySetup';
import { generateSKKN, suggestContent } from './services/geminiService';
import { Sparkles, Bot, ArrowRight, Loader2, Settings } from 'lucide-react';

const App: React.FC = () => {
  const [formData, setFormData] = useState<SKKNInputData>(INITIAL_DATA);
  const [result, setResult] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<string>(""); 
  const [isSuggestingContent, setIsSuggestingContent] = useState(false);
  const [apiKey, setApiKey] = useState<string | null>(localStorage.getItem('GEMINI_API_KEY'));
  
  const handleFormChange = (field: keyof SKKNInputData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSuggestContent = async () => {
    if (!apiKey) {
      alert("Vui lòng cấu hình API Key trước!");
      return;
    }
    setIsSuggestingContent(true);
    try {
      const suggestions = await suggestContent(formData, apiKey);
      setFormData(prev => ({
        ...prev,
        mo_ta_thuc_trang: suggestions.mo_ta_thuc_trang || prev.mo_ta_thuc_trang,
        cac_giai_phap: suggestions.cac_giai_phap && suggestions.cac_giai_phap.length > 0 
          ? suggestions.cac_giai_phap 
          : prev.cac_giai_phap,
        ket_qua_mong_doi: suggestions.ket_qua_mong_doi || prev.ket_qua_mong_doi,
        diem_moi: suggestions.diem_moi || prev.diem_moi,
        pham_vi_ap_dung: suggestions.pham_vi_ap_dung || prev.pham_vi_ap_dung
      }));
    } catch (err) {
      alert("Có lỗi khi gợi ý nội dung.");
    } finally {
      setIsSuggestingContent(false);
    }
  };

  const handleSubmit = async () => {
    if (!apiKey) {
      alert("Vui lòng cấu hình API Key trước!");
      return;
    }
    
    setIsGenerating(true);
    setResult(null); 
    setGenerationStatus("Đang khởi tạo chuyên gia AI...");

    try {
      const generatedContent = await generateSKKN(formData, apiKey, (status) => {
        setGenerationStatus(status);
      });
      setResult(generatedContent);
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra trong quá trình tạo. Vui lòng thử lại.");
    } finally {
      setIsGenerating(false);
      setGenerationStatus("");
    }
  };

  const handleReset = () => {
    setResult(null);
  };

  const handleLogoutApi = () => {
    localStorage.removeItem('GEMINI_API_KEY');
    setApiKey(null);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-800">
      
      {!apiKey && <ApiKeySetup onComplete={(key) => setApiKey(key)} />}

      {/* Minimalist Header */}
      <header className="w-full max-w-[1800px] mx-auto px-6 py-5 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-emerald-500 to-teal-500 p-2.5 rounded-xl shadow-lg shadow-emerald-200">
             <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-emerald-950 leading-none tracking-tight">Trợ lý Sáng Kiến</h1>
            <p className="text-xs font-medium text-emerald-600/80 tracking-wider mt-0.5">PHIÊN BẢN 4.0 PRO</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="hidden md:block px-4 py-1.5 bg-white/60 backdrop-blur border border-white rounded-full text-xs font-semibold text-emerald-800 shadow-sm">
             Hỗ trợ giáo dục Việt Nam
           </div>
           {apiKey && (
             <button 
               onClick={handleLogoutApi}
               className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
               title="Cấu hình lại API Key"
             >
               <Settings className="w-5 h-5" />
             </button>
           )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1800px] mx-auto w-full px-4 pb-6 lg:px-8 lg:pb-8 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-120px)]">
          
          {/* Left: Form */}
          <div className="lg:col-span-5 h-full overflow-y-auto custom-scrollbar pr-2 pb-10">
             <SKKNForm 
               data={formData} 
               onChange={handleFormChange} 
               onSuggestContent={handleSuggestContent}
               onSubmit={handleSubmit}
               isGenerating={isGenerating}
               isSuggestingContent={isSuggestingContent}
               apiKey={apiKey || ""}
             />
          </div>

          {/* Right: Result Area */}
          <div className="lg:col-span-7 h-full relative flex flex-col">
            
            {/* Loading State */}
            {isGenerating && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-white/90 backdrop-blur-md rounded-3xl animate-in fade-in duration-500 border border-white/50 shadow-2xl p-8">
                <div className="relative mb-8">
                   <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center relative z-10">
                      <Bot className="w-12 h-12 text-emerald-600 animate-bounce" />
                   </div>
                   <div className="absolute inset-0 bg-emerald-400 rounded-full animate-ping opacity-20"></div>
                </div>
                <h3 className="text-2xl font-bold text-emerald-900 mb-2 text-center">Đang viết Sáng Kiến Chuyên Sâu</h3>
                <div className="flex items-center gap-2 text-emerald-600 font-medium bg-emerald-50 px-4 py-2 rounded-full mb-4">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {generationStatus || "Đang phân tích..."}
                </div>
                <p className="text-slate-500 max-w-md text-center text-sm">
                  Hệ thống đang tối ưu hóa cho tài khoản Free bằng cách nghỉ giữa các phần để tránh lỗi giới hạn (429). Quá trình này có thể mất 3-5 phút, vui lòng kiên nhẫn chờ đợi.
                </p>
              </div>
            )}

            {/* Result View */}
            {!isGenerating && result && (
              <SKKNResult content={result} data={formData} onReset={handleReset} apiKey={apiKey || ""} />
            )}

            {/* Empty / Welcome State */}
            {!isGenerating && !result && (
              <div className="h-full bg-white/60 backdrop-blur-xl rounded-3xl border border-white/60 shadow-xl flex flex-col items-center justify-center text-center p-10 relative overflow-hidden group">
                 <div className="absolute inset-0 bg-gradient-to-tr from-emerald-50/50 via-transparent to-teal-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                 
                 <div className="w-20 h-20 bg-white rounded-2xl shadow-lg shadow-emerald-100 flex items-center justify-center mb-6 rotate-3 group-hover:rotate-6 transition-transform duration-500">
                    <Sparkles className="w-10 h-10 text-emerald-500" />
                 </div>
                 
                 <h3 className="text-3xl font-bold text-emerald-950 mb-4 relative z-10">Trợ lý SKKN Chuyên Sâu</h3>
                 <p className="text-slate-600 max-w-lg leading-relaxed relative z-10 mb-8">
                   Hệ thống tạo Sáng kiến kinh nghiệm thế hệ mới: <br/>
                   <span className="font-semibold text-emerald-700">Dài hơn - Chi tiết hơn - Thực tế hơn</span>.
                 </p>
                 
                 <div className="flex items-center gap-2 text-sm font-bold text-emerald-700 bg-emerald-50 px-4 py-2 rounded-full">
                   <ArrowRight className="w-4 h-4" />
                   Nhập thông tin đề tài để bắt đầu
                 </div>
              </div>
            )}
            
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;