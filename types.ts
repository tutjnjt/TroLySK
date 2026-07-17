export interface User {
  username: string;
  fullname: string;
  access_info: string;
}

export interface SKKNInputData {
  cap_hoc: string;
  mon_hoc: string;
  lop: string;
  chu_de: string;
  tac_gia: string;
  chuc_vu: string;
  don_vi_cong_tac: string;
  nam_hoc: string;
  thanh_pho: string;
  ten_skkn: string;
  van_de_chinh: string;
  mo_ta_thuc_trang: string;
  cac_giai_phap: string[];
  ket_qua_mong_doi: string;
  diem_moi: string; // New field
  pham_vi_ap_dung: string; // New field
}

export const INITIAL_DATA: SKKNInputData = {
  cap_hoc: 'THPT',
  mon_hoc: 'Ngữ văn',
  lop: 'Toàn trường',
  chu_de: 'Đổi mới phương pháp & Ứng dụng công nghệ',
  tac_gia: 'Phạm Bá Nhật Minh',
  chuc_vu: 'Giáo viên',
  don_vi_cong_tac: 'Trường THPT Trần Hưng Đạo',
  nam_hoc: '2025-2026',
  thanh_pho: 'Tỉnh Lâm Đồng',
  ten_skkn: '',
  van_de_chinh: 'Học sinh thiếu hứng thú học tập',
  mo_ta_thuc_trang: '',
  cac_giai_phap: [''],
  ket_qua_mong_doi: '',
  diem_moi: '',
  pham_vi_ap_dung: ''
};

export const LIST_MON_HOC = [
  "Toán", "Ngữ văn", "Ngoại ngữ", "Khoa học tự nhiên", "Lịch sử và Địa lí", 
  "Nghệ thuật", "Giáo dục công dân", "Công nghệ", "Tin học", "Giáo dục thể chất",
  "Giáo dục địa phương", "Hoạt động trải nghiệm, hướng nghiệp", "Vật lí", 
  "Hóa học", "Sinh học", "Lịch sử", "Địa lí", "Âm nhạc", "Mĩ thuật",
  "Công tác chủ nhiệm lớp", "Hoạt động phong trào", 
  "Khác"
];

export const LIST_CHU_DE = [
  "Chương trình GDPT 2018 & Phát triển năng lực",
  "Đổi mới phương pháp & Ứng dụng công nghệ",
  "Minh chứng & Khảo sát thực tiễn",
  "Tính sáng tạo & Khả năng nhân rộng",
  "Quản lý giáo dục & Phát triển đội ngũ",
  "Giáo dục STEM/STEAM",
  "Giáo dục hòa nhập",
  "Phát triển văn hóa đọc",
  "Kỹ năng sống & Giá trị sống",
  "Bồi dưỡng học sinh giỏi",
  "Phụ đạo học sinh yếu kém",
  "Khác"
];

export const LIST_CHUC_VU = [
  "Cán bộ quản lý", "Tổ trưởng", "Tổ phó", "Giáo viên chủ nhiệm", 
  "Giáo viên", "Nhân viên", "Nhân viên y tế", "Kế toán", 
  "Thư viện", "Văn thư", "Khác"
];

export const LIST_VAN_DE = [
  "Học sinh thiếu hứng thú học tập",
  "Kỹ năng đọc hiểu còn hạn chế",
  "Kỹ năng viết chính tả/viết văn yếu",
  "Học sinh thụ động trong tiếp thu kiến thức",
  "Việc ứng dụng công nghệ thông tin chưa hiệu quả",
  "Khó khăn trong vận dụng kiến thức vào thực tế",
  "Chất lượng học sinh yếu kém chưa được cải thiện",
  "Phương pháp đánh giá chưa toàn diện",
  "Công tác phối hợp nhà trường - gia đình chưa chặt chẽ",
  "Kỹ năng giao tiếp và làm việc nhóm chưa tốt",
  "Quản lý lớp học chưa hiệu quả",
  "Thiếu tài liệu, học liệu phục vụ giảng dạy",
  "Khác"
];