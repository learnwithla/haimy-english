# Góc học tập Hải My English

Trang học tập cho học viên, trọng tâm là tiếng Anh giao tiếp. Trang giới thiệu và đăng ký khóa học: https://haimyenglish.com/

Website: https://learnwithla.github.io/haimy-english/

- `index.html`, `style.css`, `app.js`: 24 buổi học theo trình độ, thẻ từ, kiểm tra nhanh, quiz thiếu nhi, khu giáo viên
- `levels.js`: tên, mục tiêu và spinner của từng trình độ
- `tin-nhan.js`: lời văn các tin nhắn Zalo và nghĩa từ hay sai
- `words.js`: từ, nghĩa và file đọc của từng buổi
- `lessons.js`: danh sách bài học theo giáo trình
- `data.js`: khóa học và quiz (mỗi buổi một quiz 6 câu, mã khóa-buổi như `0-05`), nghĩa từ dùng trong tin báo điểm
- `audio/q/`: giọng đọc cho quiz thiếu nhi
- `core.js`: xử lý tài khoản, lớp và điểm, dùng cho bản thử
- `config.js`: dán link Google Apps Script vào `API` để lưu dữ liệu thật
- `apps-script/Code.gs`: phần chạy trên Google (gồm `core.js` và phần kết nối Google Sheets)
- `HUONG-DAN.md`: các bước cài đặt

Website đang nối với Google Apps Script qua `config.js`. Nếu để `API` trống, website thành bản thử: tài khoản và điểm chỉ lưu trên máy đang mở.

Link thẳng: `#a0`, `#a1`, `#a2`, `#b1`, `#b1plus` (trình độ), `#bai-hoc` hoặc `#tu-hoc` (danh sách buổi học), `#quiz` (thiếu nhi, thêm `?bai=0-05` để mở thẳng buổi 5), `#giao-vien` (cổng giáo viên).

Giọng đọc tạo bằng Kokoro (Apache 2.0). Ảnh món ăn: Unsplash, qua Jetsnack (Android, Apache 2.0) và Material UI (MIT).
