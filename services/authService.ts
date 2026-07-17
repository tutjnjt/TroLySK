
import { User } from "../types";

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxAz9GjDSDw2MKw5GO813vEASBgv8gygWHkvsOQY0fP6DgLrNvQ0jqNDiqnJWOyB2jfhA/exec';

const postToGoogleScript = async (params: Record<string, string>) => {
    try {
        const res = await fetch(SCRIPT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams(params).toString(),
        });

        if (!res.ok) {
            throw new Error(`Lỗi kết nối tới máy chủ: ${res.status} ${res.statusText}`);
        }

        const textResponse = await res.text();
        // Google Apps Script đôi khi trả về HTML lỗi nếu có exception chưa bắt
        if (textResponse.trim().startsWith('<')) {
             throw new Error('Google Apps Script trả về lỗi HTML. Vui lòng kiểm tra lại Script Deployment.');
        }

        return JSON.parse(textResponse);
    } catch (e) {
        console.error("Failed to parse JSON or Network Error:", e);
        throw new Error('Lỗi kết nối hoặc phản hồi không hợp lệ từ máy chủ.');
    }
};

export const loginUser = async (username: string, password: string): Promise<User> => {
    // Xử lý cắt khoảng trắng thừa
    const cleanUsername = username.trim();
    const cleanPassword = password.trim();

    // Gửi yêu cầu đăng nhập
    // Sheet mới có cột 'user' và 'password'
    const response = await postToGoogleScript({
        action: 'login', 
        username: cleanUsername, // Gửi cả username cho các script cũ
        user: cleanUsername,     // Gửi user cho script mới map theo cột 'user'
        password: cleanPassword
    });

    // Kiểm tra kết quả trả về
    // Script thường trả về: { result: "success", data: { user: "...", soluotsudung: 5, ... } }
    if (response && (response.result === 'success' || response.status === 'success' || response.user)) {
        const userData = response.data || response;
        
        // Mapping dữ liệu từ Sheet mới
        // Cột soluotsudung
        const soluot = userData.soluotsudung !== undefined ? userData.soluotsudung : userData.soluot;
        
        return {
            username: userData.user || userData.username || cleanUsername,
            fullname: "Giáo viên", // Sheet mới không có cột tên đầy đủ, dùng mặc định
            access_info: soluot !== undefined ? `Còn ${soluot} lượt sử dụng` : "Đăng nhập thành công"
        };
    } else {
        throw new Error(response?.message || 'Tài khoản hoặc mật khẩu không chính xác.');
    }
};
