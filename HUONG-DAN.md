# Đưa Hải My English vào chạy thật

Cần: tài khoản Google giữ dữ liệu của trung tâm và tài khoản GitHub learnwithla. Làm trên máy tính.

## A. Nơi lưu tài khoản và điểm (Google)
1. Mở https://script.google.com, chọn **New project**.
2. Xóa nội dung `Code.gs`, dán toàn bộ file `apps-script/Code.gs`, bấm lưu.
3. Chọn hàm `setup`, bấm **Run**, cho phép quyền truy cập khi Google hỏi.
4. Mở **Execution log** để lấy tên đăng nhập `quanly` và mật khẩu tạm.
5. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Bấm Deploy, chép link kết thúc bằng `/exec`.

## B. Website (đã có trên GitHub Pages)
1. Mở `config.js` trong repository này, bấm bút chì để sửa, dán link `/exec` vào giữa hai dấu nháy của `API: ''`, rồi Commit.
2. Đợi vài phút, tải lại https://learnwithla.github.io/haimy-english/. Dòng "Bản thử" biến mất là đã kết nối.

## C. Dùng lần đầu
1. Vào website > **Cổng giáo viên** (cuối trang), đăng nhập `quanly`, đổi mật khẩu.
2. Tab **Tài khoản giáo viên**: tạo tài khoản, gửi tên đăng nhập và mật khẩu tạm cho giáo viên.
3. Tab **Lớp học**: tạo lớp, chọn khóa và giáo viên.
4. Giáo viên thêm tên bé, chép danh sách PIN gửi phụ huynh.
5. Khi có bé nộp bài đầu tiên, lớp có một Google Sheet riêng. Bạn thấy link trong danh sách lớp và tự chia sẻ cho giáo viên.

## Lưu ý
- Chỉ dùng tên gọi của bé. Ai có mã lớp sẽ thấy danh sách tên, nhưng không thấy PIN hay điểm.
- Không sửa tay file "Dữ liệu (không sửa tay)" và không chia sẻ file này.
- Quên mật khẩu `quanly`: trong Apps Script chọn hàm `datLaiMatKhau`, bấm Run, xem mật khẩu tạm mới ở Execution log.
- Sai mật khẩu hoặc PIN 5 lần sẽ khóa 10 phút.
- Sửa `Code.gs` xong phải Deploy > Manage deployments > Edit > New version để giữ nguyên link.

## Giáo án cho giáo viên
- Giáo án nằm trong Google Sheet riêng "Hải My English - Giáo án cho cổng giáo viên (không sửa tay)", không nằm trong kho code công khai này. Không chia sẻ file đó.
- Giáo viên đăng nhập > tab **Giáo án** > **Mở giáo án**.
