import React, { useState } from 'react';
import { SKKNInputData, LIST_MON_HOC, LIST_CHU_DE, LIST_CHUC_VU, LIST_VAN_DE } from '../types';
import { UserCircle, School, Zap, Plus, Trash2, X, Sparkles, FileText, GraduationCap, BookOpen, Briefcase, MapPin, Calendar, Lightbulb, Target } from 'lucide-react';
import { suggestNames } from '../services/geminiService';

interface SKKNFormProps {
  data: SKKNInputData;
  onChange: (field: keyof SKKNInputData, value: any) => void;
  onSuggestContent: () => void;
  onSubmit: () => void;
  isGenerating: boolean;
  isSuggestingContent: boolean;
  apiKey: string;
}

const SKKNForm: React.FC<SKKNFormProps> = ({ 
  data, 
  onChange, 
  onSuggestContent, 
  onSubmit, 
  isGenerating,
  isSuggestingContent,
  apiKey
}) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSuggestingName, setIsSuggestingName] = useState(false);

  const handleChange = (field: keyof SKKNInputData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    onChange(field, e.target.value);
  };

  const handleSolutionChange = (index: number, value: string) => {
    const newSolutions = [...data.cac_giai_phap];
    newSolutions[index] = value;
    onChange('cac_giai_phap', newSolutions);
  };

  const addSolution = () => {
    onChange('cac_giai_phap', [...data.cac_giai_phap, '']);
  };

  const removeSolution = (index: number) => {
    const newSolutions = data.cac_giai_phap.filter((_, i) => i !== index);
    onChange('cac_giai_phap', newSolutions);
  };

  const handleGetNameSuggestions = async () => {
    if (!data.mon_hoc || !data.cap_hoc) {
      alert("Vui lòng chọn Môn học và Cấp học trước!");
      return;
    }
    setIsSuggestingName(true);
    setShowSuggestions(true);
    try {
      const names = await suggestNames(data, apiKey);
      setSuggestions(names);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSuggestingName(false);
    }
  };

  const selectSuggestion = (name: string) => {
    onChange('ten_skkn', name);
    setShowSuggestions(false);
  };

  const hasSolutions = data.cac_giai_phap.length > 0 && data.cac_giai_phap.some(s => typeof s === 'string' && s.trim().length > 0);
  const showSuggestContentBtn = !hasSolutions || (data.cac_giai_phap.length === 1 && data.cac_giai_phap[0] === '');

  // --- STYLES ---
  const cardStyle = "bg-white rounded-2xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-emerald-100/50 hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-shadow duration-300";
  const labelStyle = "block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1";
  const inputStyle = "w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-slate-700 font-medium placeholder:text-slate-300";
  const sectionHeaderStyle = "text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2";

  return (
    <div className="space-y-6 pb-24">
      
      {/* Header Card */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-2xl font-bold mb-1">Thiết lập Sáng Kiến</h2>
        <p className="text-emerald-100 text-sm opacity-90">Nhập thông tin để AI xây dựng đề cương và nội dung chi tiết.</p>
      </div>

      {/* Card 1: Thông tin chung */}
      <div className={cardStyle}>
        <h3 className={sectionHeaderStyle}>
          <UserCircle className="w-5 h-5 text-emerald-600" /> 
          Hồ sơ tác giả & Đơn vị
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
           <div>
              <label className={labelStyle}>Họ và tên</label>
              <div className="relative">
                <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="text" value={data.tac_gia} onChange={handleChange('tac_gia')} className={`${inputStyle} pl-10`} placeholder="Nguyễn Văn A" />
              </div>
           </div>
           <div>
              <label className={labelStyle}>Chức vụ</label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select value={data.chuc_vu} onChange={handleChange('chuc_vu')} className={`${inputStyle} pl-10 appearance-none`}>
                   <option value="">Chọn chức vụ</option>
                   {LIST_CHUC_VU.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
           </div>
           <div className="md:col-span-2">
              <label className={labelStyle}>Đơn vị công tác</label>
              <div className="relative">
                <School className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="text" value={data.don_vi_cong_tac} onChange={handleChange('don_vi_cong_tac')} className={`${inputStyle} pl-10`} />
              </div>
           </div>
           <div>
              <label className={labelStyle}>Tỉnh / Thành phố</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="text" value={data.thanh_pho} onChange={handleChange('thanh_pho')} className={`${inputStyle} pl-10`} />
              </div>
           </div>
           <div>
              <label className={labelStyle}>Năm học</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="text" value={data.nam_hoc} onChange={handleChange('nam_hoc')} className={`${inputStyle} pl-10`} />
              </div>
           </div>
        </div>
      </div>

      {/* Card 2: Phạm vi & Chủ đề */}
      <div className={cardStyle}>
        <h3 className={sectionHeaderStyle}>
          <BookOpen className="w-5 h-5 text-teal-600" /> 
          Phạm vi Sáng kiến
        </h3>
        <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelStyle}>Cấp học</label>
              <select value={data.cap_hoc} onChange={handleChange('cap_hoc')} className={inputStyle}>
                <option value="Mầm non">Mầm non</option>
                <option value="Tiểu học">Tiểu học</option>
                <option value="THCS">THCS</option>
                <option value="THPT">THPT</option>
                <option value="GDTX">GDTX</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className={labelStyle}>Môn / Lĩnh vực</label>
              <select value={data.mon_hoc} onChange={handleChange('mon_hoc')} className={inputStyle}>
                <option value="">Chọn môn</option>
                {LIST_MON_HOC.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className={labelStyle}>Lớp áp dụng</label>
              <select value={data.lop} onChange={handleChange('lop')} className={inputStyle}>
                 {[...Array(12)].map((_, i) => <option key={i} value={`Lớp ${i + 1}`}>Lớp {i + 1}</option>)}
                 <option value="Toàn trường">Toàn trường</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className={labelStyle}>Chủ đề trọng tâm</label>
              <select value={data.chu_de} onChange={handleChange('chu_de')} className={inputStyle}>
                <option value="">Chọn chủ đề</option>
                {LIST_CHU_DE.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
        </div>

        <div className="mt-6">
             <label className={labelStyle}>Tên Đề tài Sáng kiến</label>
             <div className="flex gap-2">
               <input
                type="text"
                value={data.ten_skkn}
                onChange={handleChange('ten_skkn')}
                className={`${inputStyle} font-bold text-emerald-900`}
                placeholder="Nhập tên đề tài..."
               />
               <button 
                onClick={handleGetNameSuggestions}
                disabled={isSuggestingName}
                className="bg-teal-100 hover:bg-teal-200 text-teal-700 px-4 rounded-xl font-medium flex items-center justify-center transition-colors min-w-[50px]"
                title="Gợi ý tên đề tài"
               >
                 <Sparkles className={`w-5 h-5 ${isSuggestingName ? 'animate-spin' : ''}`} />
               </button>
             </div>

             {/* Suggestions Dropdown */}
             {showSuggestions && (
               <div className="mt-3 bg-white border border-emerald-100 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                 <div className="bg-emerald-50 px-4 py-2 border-b border-emerald-100 flex justify-between items-center">
                    <span className="text-xs font-bold text-emerald-700 uppercase">Gợi ý từ AI</span>
                    <button onClick={() => setShowSuggestions(false)}><X className="w-4 h-4 text-emerald-500" /></button>
                 </div>
                 <div className="p-2 space-y-1">
                   {isSuggestingName ? (
                      <div className="p-4 text-center text-sm text-gray-400">Đang suy nghĩ...</div>
                   ) : suggestions.length > 0 ? (
                     suggestions.map((name, i) => (
                       <button key={i} onClick={() => selectSuggestion(name)} className="w-full text-left text-sm p-3 rounded-lg hover:bg-emerald-50 text-slate-700 transition-colors border border-transparent hover:border-emerald-100">
                         {name}
                       </button>
                     ))
                   ) : (
                     <div className="p-4 text-center text-sm text-red-400">Không tìm thấy gợi ý phù hợp.</div>
                   )}
                 </div>
               </div>
             )}
        </div>
      </div>

      {/* Card 3: Nội dung cốt lõi */}
      <div className={cardStyle}>
        <h3 className={sectionHeaderStyle}>
          <Zap className="w-5 h-5 text-amber-500" /> 
          Nội dung cốt lõi
        </h3>
        
        <div className="space-y-5">
            <div>
              <label className={labelStyle}>Vấn đề / Thực trạng</label>
              <select value={data.van_de_chinh} onChange={handleChange('van_de_chinh')} className={inputStyle}>
                {LIST_VAN_DE.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
              <textarea
                value={data.mo_ta_thuc_trang}
                onChange={handleChange('mo_ta_thuc_trang')}
                rows={3}
                className={`${inputStyle} mt-3 min-h-[80px] resize-none`}
                placeholder="Mô tả chi tiết khó khăn, tồn tại hiện có..."
              />
            </div>

            {/* NEW FIELDS START */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelStyle}>
                  <Lightbulb className="w-3 h-3 inline-block mr-1 text-amber-500" />
                  Điểm mới / Tính sáng tạo
                </label>
                <textarea
                  value={data.diem_moi}
                  onChange={handleChange('diem_moi')}
                  rows={3}
                  className={`${inputStyle} resize-none`}
                  placeholder="SKKN này có gì mới so với trước đây? (VD: Sử dụng phần mềm X, áp dụng quy trình Y...)"
                />
              </div>
              <div>
                <label className={labelStyle}>
                  <Target className="w-3 h-3 inline-block mr-1 text-blue-500" />
                  Phạm vi & Đối tượng áp dụng
                </label>
                <textarea
                  value={data.pham_vi_ap_dung}
                  onChange={handleChange('pham_vi_ap_dung')}
                  rows={3}
                  className={`${inputStyle} resize-none`}
                  placeholder="Áp dụng cho ai? Ở đâu? (VD: Học sinh khối 12, CLB Tiếng Anh...)"
                />
              </div>
            </div>
            {/* NEW FIELDS END */}

            <div>
              <label className={`${labelStyle} flex justify-between items-center`}>
                 <span>Giải pháp / Biện pháp</span>
                 <button onClick={addSolution} className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1 text-[10px] bg-emerald-50 px-2 py-1 rounded-md transition-colors">
                   <Plus className="w-3 h-3" /> Thêm
                 </button>
              </label>
              <div className="space-y-3 mt-2">
                {data.cac_giai_phap.map((gp, index) => (
                  <div key={index} className="flex gap-3 items-start group">
                     <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-500 text-xs font-bold mt-3 shrink-0 border border-slate-200">
                       {index + 1}
                     </span>
                     <textarea
                      value={gp}
                      onChange={(e) => handleSolutionChange(index, e.target.value)}
                      rows={2}
                      className={`${inputStyle} resize-none`}
                      placeholder={`Biện pháp ${index + 1}`}
                     />
                     <button 
                      onClick={() => removeSolution(index)}
                      className="mt-3 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                     >
                       <Trash2 className="w-4 h-4" />
                     </button>
                  </div>
                ))}
              </div>
            </div>
            
             <div>
              <label className={labelStyle}>Hiệu quả / Kết quả mong đợi</label>
              <textarea
                value={data.ket_qua_mong_doi}
                onChange={handleChange('ket_qua_mong_doi')}
                rows={3}
                className={inputStyle}
                placeholder="Dự kiến kết quả đạt được..."
              />
            </div>
        </div>
      </div>

      {/* Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 lg:left-auto lg:w-[41.666667%] w-full bg-white/80 backdrop-blur-md border-t border-emerald-100 p-4 z-40 flex gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        {showSuggestContentBtn ? (
           <button
             onClick={onSuggestContent}
             disabled={isSuggestingContent}
             className={`flex-1 py-3 px-6 rounded-xl font-bold text-white shadow-lg shadow-emerald-200 transition-all transform hover:-translate-y-0.5 active:translate-y-0
               ${isSuggestingContent ? 'bg-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600'}`}
           >
             {isSuggestingContent ? 'Đang phân tích...' : 'Gợi ý nội dung'}
           </button>
        ) : (
          <button
            onClick={onSubmit}
            disabled={isGenerating}
            className={`flex-1 py-3 px-6 rounded-xl font-bold text-white shadow-lg shadow-emerald-200 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2
              ${isGenerating ? 'bg-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700'}`}
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Đang viết Sáng Kiến...
              </>
            ) : (
              <>
                <GraduationCap className="w-5 h-5" />
                Tạo Sáng Kiến
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default SKKNForm;