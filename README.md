# Góc học tập Hải My English

Trang học tập cho học viên, trọng tâm là tiếng Anh giao tiếp. Trang giới thiệu và đăng ký khóa học: https://haimyenglish.com/

Website: https://learnwithla.github.io/haimy-english/

- `index.html`, `style.css`, `app.js`: góc luyện giao tiếp theo trình độ, quiz thiếu nhi, khu giáo viên
- `levels.js`: câu nghe nói và câu sửa lỗi theo trình độ A0 đến B1+
- `lessons.js`: danh sách bài học theo giáo trình
- `data.js`: khóa học và câu hỏi quiz (sửa câu hỏi ở đây)
- `core.js`: xử lý tài khoản, lớp và điểm, dùng cho bản thử
- `config.js`: dán link Google Apps Script vào `API` để lưu dữ liệu thật
- `apps-script/Code.gs`: phần chạy trên Google (gồm `core.js` và phần kết nối Google Sheets)
- `HUONG-DAN.md`: các bước cài đặt

Website đang nối với Google Apps Script qua `config.js`. Nếu để `API` trống, website thành bản thử: tài khoản và điểm chỉ lưu trên máy đang mở.

Link thẳng tới một trình độ: thêm `#a0`, `#a1`, `#a2`, `#b1` hoặc `#b1plus` sau địa chỉ trang.

Giọng đọc tạo bằng Kokoro (Apache 2.0). Ảnh món ăn: Unsplash, qua Jetsnack (Android, Apache 2.0) và Material UI (MIT).
