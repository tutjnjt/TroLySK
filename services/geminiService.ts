import { GoogleGenAI, Type } from "@google/genai";
import { SKKNInputData } from "../types";

// Hướng dẫn hệ thống nhấn mạnh vào sự nhất quán và chuyên sâu
const SYSTEM_INSTRUCTION = `Bạn là Chuyên gia Tư vấn Giáo dục cao cấp và là Thành viên Hội đồng thẩm định Sáng kiến kinh nghiệm cấp Tỉnh/Thành phố.
Nhiệm vụ của bạn là hỗ trợ giáo viên viết Sáng kiến (SKKN) đạt giải cao, đáp ứng đầy đủ các tiêu chí của Chương trình GDPT 2018.

NGUYÊN TẮC VÀNG:
1. **Tính sư phạm:** Ngôn ngữ phải chuẩn mực, trang trọng, sử dụng đúng thuật ngữ chuyên môn giáo dục hiện đại.
2. **Tính thực tiễn:** Không viết lý thuyết suông. Mọi giải pháp phải có quy trình thực hiện rõ ràng, có ví dụ minh họa cụ thể từ bài học thực tế.
3. **Tính xuyên suốt:** Mọi nội dung phải bám sát Tên đề tài, Chủ đề và Vấn đề thực trạng đã nêu. Tuyệt đối không lạc đề.
4. **Định dạng:** Sử dụng Markdown (Heading #, ##, ###), in đậm các từ khóa quan trọng, sử dụng bảng biểu khi cần so sánh.
5. **Cấm:** Không chào hỏi, không kết luận xã giao, không dùng tiếng Anh trừ trường hợp thuật ngữ chuyên môn chưa có từ thay thế.
6. **Tuân thủ Ngữ cảnh:** Phải bám sát thông tin về "Lớp/Đối tượng" và "Môn học" được cung cấp trong phần Ngữ cảnh. Tuyệt đối không tự ý mặc định là "Khối 10" nếu ngữ cảnh yêu cầu lớp khác hoặc "Toàn trường".`;

const getAIClient = (apiKey: string) => {
  return new GoogleGenAI({ apiKey });
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const callWithRetry = async (fn: () => Promise<any>, maxRetries = 7): Promise<any> => {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const errorMsg = error?.message || "";
      const isRateLimit = errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED') || errorMsg.includes('Quota');
      
      if (isRateLimit && i < maxRetries - 1) {
        // Nếu API báo lỗi 429, chờ lâu hơn (tăng dần theo số lần thử)
        // Free tier cần thời gian nghỉ thực sự để reset quota
        const waitTime = Math.pow(2, i) * 10000 + Math.random() * 5000;
        console.warn(`Giới hạn yêu cầu (Quota), đang nghỉ ${Math.round(waitTime/1000)} giây để reset... (Lần ${i + 1}/${maxRetries})`);
        await delay(waitTime);
        continue;
      }
      
      // Lỗi quá tải server (503) hoặc lỗi mạng
      if ((errorMsg.includes('503') || errorMsg.includes('500') || errorMsg.includes('fetch')) && i < maxRetries - 1) {
        const waitTime = 5000 + Math.random() * 3000;
        await delay(waitTime);
        continue;
      }

      throw error;
    }
  }
  throw lastError;
};

// Helper: Tạo khối ngữ cảnh để nhắc AI nhớ nhiệm vụ xuyên suốt
const getContextBlock = (data: SKKNInputData) => {
  return `
  --- NGỮ CẢNH BẮT BUỘC (TUÂN THỦ XUYÊN SUỐT) ---
  - Tên sáng kiến: "${data.ten_skkn}"
  - Môn học/Lĩnh vực: ${data.mon_hoc}
  - Lớp/Đối tượng: ${data.lop}
  - Chủ đề trọng tâm: ${data.chu_de}
  - Vấn đề cần giải quyết: ${data.van_de_chinh}
  - Điểm mới/Sáng tạo: "${data.diem_moi}"
  - Phạm vi áp dụng: "${data.pham_vi_ap_dung}"
  --------------------------------------------------
  `;
};

export const suggestNames = async (data: SKKNInputData, apiKey: string): Promise<string[]> => {
  if (!apiKey) return [];
  const ai = getAIClient(apiKey);
  const prompt = `
  ${getContextBlock(data)}
  Yêu cầu: Dựa trên Môn học, Lớp, Chủ đề và Vấn đề thực trạng ở trên, hãy gợi ý 4 tên đề tài Sáng kiến kinh nghiệm hay, mang tính thực tiễn cao. Tuyệt đối không mặc định là khối 10 nếu ngữ cảnh yêu cầu khác.
  Lưu ý: Nếu "Tên sáng kiến" hiện tại là vô nghĩa hoặc quá ngắn, hãy bỏ qua nó và tạo tên mới hoàn toàn dựa trên các thông tin chuyên môn khác.
  Tên đề tài phải bắt đầu bằng các từ khóa hành động như: "Một số biện pháp...", "Giải pháp...", "Kinh nghiệm...", "Vận dụng...".
  `;

  try {
    const response = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { 
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            names: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Danh sách 4 tên đề tài gợi ý"
            }
          },
          required: ["names"]
        }
      }
    }));
    const result = JSON.parse(response.text || '{"names":[]}');
    return result.names || [];
  } catch (error) {
    console.error("Gemini API Error (suggestNames):", error);
    return [];
  }
};

export const suggestContent = async (data: SKKNInputData, apiKey: string): Promise<Partial<SKKNInputData>> => {
  if (!apiKey) return {};
  const ai = getAIClient(apiKey);
  const prompt = `
  ${getContextBlock(data)}
  Yêu cầu: Gợi ý nội dung cốt lõi để xây dựng đề cương. Phải bám sát thông tin về Lớp và Môn học trong Ngữ cảnh.
  `;
  try {
    const response = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { 
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mo_ta_thuc_trang: { type: Type.STRING },
            cac_giai_phap: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            ket_qua_mong_doi: { type: Type.STRING },
            diem_moi: { type: Type.STRING },
            pham_vi_ap_dung: { type: Type.STRING }
          }
        }
      }
    }));
    const result = JSON.parse(response.text || "{}");
    // Ensure cac_giai_phap is an array of strings
    if (result.cac_giai_phap && Array.isArray(result.cac_giai_phap)) {
      result.cac_giai_phap = result.cac_giai_phap.map((item: any) => 
        typeof item === 'string' ? item : JSON.stringify(item)
      );
    }
    return result;
  } catch (error) {
    return {};
  }
};

const THINKING_CONFIG = {
  thinkingConfig: { thinkingBudget: 4096 } // Giảm budget để phản hồi nhanh hơn trên tài khoản Free
};

// 1. Phần Mở đầu & Lý luận
const generatePart1_Theory = async (ai: GoogleGenAI, data: SKKNInputData): Promise<string> => {
  const prompt = `
  ${getContextBlock(data)}
  NHIỆM VỤ: Viết PHẦN I (Mở đầu) và PHẦN II.1 (Cơ sở lý luận).
  
  YÊU CẦU CHI TIẾT:
  1. **Lý do chọn đề tài:** 
     - Phân tích bối cảnh đổi mới giáo dục theo Chương trình GDPT 2018.
     - Nêu rõ mâu thuẫn giữa yêu cầu phát triển năng lực/phẩm chất của môn ${data.mon_hoc} và thực trạng yếu kém về "${data.van_de_chinh}" tại đơn vị.
     - Khẳng định tính cấp thiết và giá trị thực tiễn của đề tài.
  2. **Mục đích nghiên cứu:** Nêu rõ mục tiêu thay đổi thái độ, kỹ năng hoặc kết quả học tập của học sinh.
  3. **Cơ sở lý luận:** 
     - Trích dẫn các quan điểm giáo dục hiện đại (ví dụ: Thuyết kiến tạo, dạy học tích cực, dạy học phân hóa...).
     - Chỉ rõ các văn bản pháp lý, thông tư của Bộ GD&ĐT liên quan đến môn ${data.mon_hoc} và chủ đề "${data.chu_de}".
  
  CẤU TRÚC:
  # PHẦN I: ĐẶT VẤN ĐỀ
  1. Lý do chọn đề tài
  2. Mục đích nghiên cứu
  3. Đối tượng và phạm vi nghiên cứu
  4. Phương pháp nghiên cứu (Nêu ít nhất 3 phương pháp: Quan sát, Thực nghiệm, Điều tra...)

  # PHẦN II: NỘI DUNG NGHIÊN CỨU
  ## 1. Cơ sở lý luận của vấn đề
  `;
  const response = await callWithRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { systemInstruction: SYSTEM_INSTRUCTION, ...THINKING_CONFIG }
  }));
  return response.text || "";
};

// 2. Phần Thực trạng
const generatePart2_Reality = async (ai: GoogleGenAI, data: SKKNInputData): Promise<string> => {
  const prompt = `
  ${getContextBlock(data)}
  NHIỆM VỤ: Viết PHẦN II.2 (Thực trạng vấn đề).
  
  YÊU CẦU CHI TIẾT:
  1. **Đặc điểm tình hình:** Nêu thuận lợi và khó khăn của nhà trường, giáo viên và học sinh đối với môn ${data.mon_hoc}.
  2. **Khảo sát thực trạng:** 
     - Xây dựng bảng số liệu khảo sát đầu năm học về vấn đề "${data.van_de_chinh}".
     - Số liệu phải thể hiện rõ sự hạn chế (ví dụ: % học sinh chưa hứng thú, % học sinh chưa đạt kỹ năng...).
  3. **Phân tích nguyên nhân:** 
     - Nguyên nhân khách quan (Cơ sở vật chất, môi trường...).
     - Nguyên nhân chủ quan (Phương pháp dạy học cũ, tâm lý học sinh...).
     - Nhấn mạnh nguyên nhân cốt lõi mà Sáng kiến này sẽ tập trung giải quyết.
 
  CẤU TRÚC:
  ## 2. Thực trạng vấn đề
  a) Thuận lợi và khó khăn
  b) Số liệu khảo sát thực trạng (Dùng bảng biểu, thẻ <br> để xuống dòng trong ô).
  c) Đánh giá chung và Phân tích nguyên nhân
  `;
  const response = await callWithRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { systemInstruction: SYSTEM_INSTRUCTION, ...THINKING_CONFIG }
  }));
  return response.text || "";
};

// 3. Giải pháp chi tiết
const generateSolutionDetail = async (ai: GoogleGenAI, data: SKKNInputData, solutionName: string, index: number): Promise<string> => {
  const prompt = `
  ${getContextBlock(data)}
  NHIỆM VỤ: Viết chi tiết Biện pháp số ${index + 1}: "${solutionName}".
  
  YÊU CẦU KHẮT KHE VỀ TÍNH CHUYÊN MÔN:
  1. **Tính mới và sáng tạo:** Giải thích rõ biện pháp này có gì khác biệt so với cách dạy truyền thống.
  2. **Quy trình thực hiện:** Mô tả chi tiết các bước (Bước 1, Bước 2, Bước 3...). Mỗi bước cần nêu rõ:
     - Giáo viên chuẩn bị gì, tổ chức thế nào?
     - Học sinh thực hiện nhiệm vụ gì, tương tác ra sao?
  3. **Ví dụ minh họa thực tế:** 
     - Lấy 01 ví dụ cụ thể từ một bài học trong Sách giáo khoa ${data.lop} môn ${data.mon_hoc}.
     - Nêu rõ tên bài, hoạt động cụ thể và kết quả sản phẩm của học sinh.
  4. **Tính khả thi:** Biện pháp phải dễ áp dụng, không tốn kém quá nhiều chi phí.
  
  CẤU TRÚC:
  ### 3.${index + 1}. Biện pháp ${index + 1}: ${solutionName}
  a) Mục đích và ý nghĩa của biện pháp
  b) Nội dung và quy trình thực hiện (Viết sâu, chi tiết từng bước)
  c) Ví dụ minh họa áp dụng vào bài học cụ thể (Rất quan trọng)
  d) Đánh giá tính mới và hiệu quả bước đầu
  `;
  const response = await callWithRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { systemInstruction: SYSTEM_INSTRUCTION, ...THINKING_CONFIG }
  }));
  return response.text || "";
};

// 4. Kết quả & Kết luận
const generatePart3_Conclusion = async (ai: GoogleGenAI, data: SKKNInputData): Promise<string> => {
  const prompt = `
  ${getContextBlock(data)}
  NHIỆM VỤ: Viết phần Hiệu quả và Kết luận.
  
  YÊU CẦU CHI TIẾT:
  1. **Hiệu quả đối với học sinh:** So sánh số liệu trước và sau khi áp dụng sáng kiến (Dùng bảng biểu). Nêu rõ sự thay đổi về phẩm chất, năng lực và kết quả học tập.
  2. **Hiệu quả đối với giáo viên và đồng nghiệp:** Sự thay đổi về phương pháp dạy học, khả năng tự tin, sự lan tỏa trong tổ chuyên môn.
  3. **Bài học kinh nghiệm:** Đúc rút những điều cốt lõi để duy trì hiệu quả của sáng kiến.
  4. **Kiến nghị:** Đề xuất với Ban giám hiệu hoặc Phòng/Sở GD&ĐT về cơ sở vật chất hoặc bồi dưỡng chuyên môn.
  
  CẤU TRÚC:
  ## 4. Hiệu quả của sáng kiến
  a) Kết quả khảo sát đối chứng (Bảng số liệu so sánh đầu năm và cuối năm)
  b) Đánh giá định tính (Sự thay đổi về thái độ, kỹ năng)
  
  # PHẦN III: KẾT LUẬN VÀ KIẾN NGHỊ
  1. Kết luận chung về giá trị của đề tài
  2. Bài học kinh nghiệm rút ra
  3. Kiến nghị và đề xuất
  `;
  const response = await callWithRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { systemInstruction: SYSTEM_INSTRUCTION, ...THINKING_CONFIG }
  }));
  return response.text || "";
};

// 5. Tài liệu tham khảo
const generateReferences = async (ai: GoogleGenAI, data: SKKNInputData): Promise<string> => {
  const prompt = `
  ${getContextBlock(data)}
  NHIỆM VỤ: Soạn Danh mục Tài liệu tham khảo.
  YÊU CẦU: Liệt kê các văn bản chỉ đạo, sách giáo khoa ${data.mon_hoc} ${data.lop}, các tài liệu chuyên môn liên quan đến chủ đề "${data.chu_de}".
  
  CẤU TRÚC:
  # TÀI LIỆU THAM KHẢO
  `;
  const response = await callWithRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { systemInstruction: SYSTEM_INSTRUCTION, ...THINKING_CONFIG }
  }));
  return response.text || "";
};

// 6. Phụ lục
const generatePart4_Appendix = async (ai: GoogleGenAI, data: SKKNInputData): Promise<string> => {
  const solutionsSummary = data.cac_giai_phap.map((s, i) => `Biện pháp ${i+1}: ${s}`).join('; ');

  const prompt = `
  ${getContextBlock(data)}
  NHIỆM VỤ: Soạn PHỤ LỤC (Giáo án minh họa).
  
  YÊU CẦU KHẮT KHE VỀ TÍNH LIÊN KẾT (TRÁNH LẠC ĐỀ):
  1. Chọn 01 bài học cụ thể trong Sách giáo khoa ${data.mon_hoc} ${data.lop} để soạn Kế hoạch bài dạy (Giáo án).
  2. Giáo án này phải là MINH CHỨNG thực tế cho việc áp dụng các biện pháp: "${solutionsSummary}".
  3. Trong tiến trình dạy học, phải CHÚ THÍCH rõ: [Áp dụng Biện pháp X tại đây].
  4. Nếu đề tài về Công nghệ thông tin -> Phải mô tả rõ dùng phần mềm gì, link đâu.
  5. Nếu đề tài về Trò chơi -> Phải mô tả luật chơi cụ thể.
  
  CẤU TRÚC:
  # PHỤ LỤC
  **Phụ lục 1: Kế hoạch bài dạy minh họa**
  - Tên bài dạy: ...
  - Mục tiêu: ...
  - Tiến trình dạy học (Kẻ bảng, dùng <br> xuống dòng).
  
  **Phụ lục 2: Phiếu học tập / Công cụ khảo sát**
  `;
  const response = await callWithRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { systemInstruction: SYSTEM_INSTRUCTION, ...THINKING_CONFIG }
  }));
  return response.text || "";
};

export const generateSKKN = async (data: SKKNInputData, apiKey: string, onProgress?: (msg: string) => void): Promise<string> => {
  const ai = getAIClient(apiKey);
  try {
    // Tăng thời gian nghỉ giữa các phần để tối ưu cho tài khoản Free (tránh 429)
    const SECTION_DELAY = 12000; 

    if (onProgress) onProgress("Đang viết Phần I: Đặt vấn đề...");
    const part1 = await generatePart1_Theory(ai, data);
    await delay(SECTION_DELAY);

    if (onProgress) onProgress("Đang phân tích Thực trạng...");
    const part2_Reality = await generatePart2_Reality(ai, data);
    await delay(SECTION_DELAY);

    let part2_Solutions = "## 3. Các biện pháp đã tiến hành\n\n";
    for (let i = 0; i < data.cac_giai_phap.length; i++) {
      const gp = data.cac_giai_phap[i];
      if (gp && typeof gp === 'string' && gp.trim()) {
        if (onProgress) onProgress(`Đang viết Biện pháp ${i + 1}...`);
        const solContent = await generateSolutionDetail(ai, data, gp, i);
        part2_Solutions += `${solContent}\n\n`;
        // Nghỉ lâu hơn giữa các giải pháp vì đây là phần nặng nhất
        await delay(SECTION_DELAY + 3000);
      }
    }

    if (onProgress) onProgress("Đang viết Kết luận...");
    const part3 = await generatePart3_Conclusion(ai, data);
    await delay(SECTION_DELAY);

    if (onProgress) onProgress("Đang tổng hợp Tài liệu tham khảo...");
    const refs = await generateReferences(ai, data);
    await delay(SECTION_DELAY);

    if (onProgress) onProgress("Đang biên soạn Phụ lục (Giáo án minh họa)...");
    const appendix = await generatePart4_Appendix(ai, data);

    return `${part1}\n\n${part2_Reality}\n\n${part2_Solutions}\n\n${part3}\n\n${refs}\n\n${appendix}`;
  } catch (error) {
    throw error;
  }
};

export const generateConfirmationLetter = async (data: SKKNInputData, apiKey: string): Promise<any> => {
  const ai = getAIClient(apiKey);
  const prompt = `
  ${getContextBlock(data)}
  NHIỆM VỤ: Viết nội dung cho "GIẤY XÁC NHẬN HIỆU QUẢ ÁP DỤNG, KHẢ NĂNG NHÂN RỘNG CỦA SÁNG KIẾN".
  
  YÊU CẦU NỘI DUNG (Dựa trên dữ liệu sáng kiến đã có):
  1. Về hiệu quả kinh tế: Phân tích việc tiết kiệm thời gian, công sức, chi phí hoặc tăng hiệu suất công việc nhờ sáng kiến.
  2. Về lợi ích xã hội: Phân tích sự thay đổi tích cực về thái độ, kỹ năng, hứng thú học tập của học sinh và sự lan tỏa chuyên môn.
  3. Đánh giá về khả năng nhân rộng: Khẳng định sáng kiến có thể áp dụng cho các khối lớp khác, trường khác hoặc địa phương khác.
  4. Kết luận hiệu quả áp dụng: Tóm tắt ngắn gọn giá trị cốt lõi.

  YÊU CẦU ĐỊNH DẠNG: Trả về JSON: {kinh_te, xa_hoi, nhan_rong, ket_luan}. 
  Mỗi phần viết khoảng 3-4 câu văn chuyên sâu, súc tích.
  `;

  try {
    const response = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { 
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            kinh_te: { type: Type.STRING },
            xa_hoi: { type: Type.STRING },
            nhan_rong: { type: Type.STRING },
            ket_luan: { type: Type.STRING }
          },
          required: ["kinh_te", "xa_hoi", "nhan_rong", "ket_luan"]
        }
      }
    }));
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error generating confirmation letter:", error);
    return {
      kinh_te: "Tiết kiệm thời gian soạn giảng và chuẩn bị đồ dùng dạy học nhờ ứng dụng công nghệ thông tin và các giải pháp tối ưu hóa quy trình.",
      xa_hoi: "Học sinh hào hứng, chủ động hơn trong học tập, phát triển năng lực tự học và giải quyết vấn đề. Tạo môi trường học tập tích cực.",
      nhan_rong: "Sáng kiến có tính linh hoạt cao, dễ dàng điều chỉnh để áp dụng cho các khối lớp khác trong trường và các trường có điều kiện tương đồng.",
      ket_luan: "Sáng kiến mang lại hiệu quả thiết thực, góp phần nâng cao chất lượng dạy và học môn học tại đơn vị."
    };
  }
};

export const generateReportMẫu03 = async (data: SKKNInputData, apiKey: string): Promise<any> => {
  const ai = getAIClient(apiKey);
  const prompt = `
  ${getContextBlock(data)}
  NHIỆM VỤ: Viết nội dung cho "BÁO CÁO Hiệu quả áp dụng, khả năng nhân rộng của sáng kiến" (Mẫu số 03).
  
  YÊU CẦU NỘI DUNG (Dựa trên dữ liệu sáng kiến):
  1. Mô tả ngắn gọn nội dung và tính mới: Tóm tắt 2-3 ý chính về giải pháp và điểm sáng tạo nhất.
  2. Hiệu quả về kinh tế: Nêu rõ việc tiết kiệm (thời gian, chi phí, nhân lực).
  3. Hiệu quả về thời gian: Rút ngắn quy trình, tiết kiệm thời gian giảng dạy/chuẩn bị.
  4. Lợi ích xã hội: Tác động đến học sinh, đồng nghiệp và môi trường giáo dục.
  5. Cam kết của cá nhân: Viết 1 câu khẳng định không vi phạm bản quyền và tự nguyện áp dụng.

  YÊU CẦU ĐỊNH DẠNG: Trả về JSON: {tom_tat_tinh_moi, kinh_te, thoi_gian, xa_hoi, cam_ket}. 
  Mỗi phần viết súc tích, chuyên nghiệp.
  `;

  try {
    const response = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { 
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tom_tat_tinh_moi: { type: Type.STRING },
            kinh_te: { type: Type.STRING },
            thoi_gian: { type: Type.STRING },
            xa_hoi: { type: Type.STRING },
            cam_ket: { type: Type.STRING }
          },
          required: ["tom_tat_tinh_moi", "kinh_te", "thoi_gian", "xa_hoi", "cam_ket"]
        }
      }
    }));
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error generating report mẫu 03:", error);
    return {
      tom_tat_tinh_moi: `Sáng kiến tập trung vào việc ${data.chu_de} thông qua các biện pháp ${data.cac_giai_phap.join(', ')}. Điểm mới là sự kết hợp linh hoạt giữa lý thuyết và thực hành, ứng dụng CNTT hiệu quả.`,
      kinh_te: "Giảm thiểu chi phí mua sắm học liệu đắt tiền bằng cách tận dụng các nguồn tài nguyên số và vật liệu tái chế.",
      thoi_gian: "Rút ngắn 20-30% thời gian chuẩn bị bài giảng nhờ hệ thống hóa tư liệu và quy trình tổ chức hoạt động.",
      xa_hoi: "Nâng cao năng lực tự chủ của học sinh, tạo không khí lớp học sôi nổi, tích cực. Được đồng nghiệp đánh giá cao và áp dụng rộng rãi.",
      cam_ket: "Tôi cam đoan những nội dung báo cáo trên là đúng sự thật, không sao chép hoặc vi phạm bản quyền của người khác."
    };
  }
};
