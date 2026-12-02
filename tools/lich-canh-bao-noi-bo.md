# Lịch "Cảnh báo trễ leadtime nội bộ → My Phone" (máy TIENDUONG)

Lịch RIÊNG, tách hẳn khỏi lịch gửi báo cáo đối tác. Chỉ gửi vào Zalo "My Phone" của anh Quý.
Giờ chạy: 8g15 hằng ngày (giả định, đổi khi anh Quý yêu cầu) + chạy khi anh Quý yêu cầu.

## Prompt của lịch

Việc NỘI BỘ của anh Quý (Kho vận HCM): gửi báo cáo cảnh báo trễ leadtime vào Zalo "My Phone". Trả lời tiếng Việt, ngắn gọn.
TUYỆT ĐỐI KHÔNG gửi gì vào nhóm Zalo đối tác, KHÔNG chạy báo cáo NCC gửi đối tác. Chỉ gửi đúng 1 lần vào "My Phone".
Dùng trình duyệt tích hợp (tools mcp__remote-devices__Claude_Browser__*; nạp hết bằng ToolSearch query "mcp__remote-devices__Claude_Browser__" max_results 64). Không nhập mật khẩu.

1. preview_start https://khovanhcm.github.io/report-ncc/canhbao/?a=259aed26d00a472a&_=<timestamp> . Chờ `window.__cbReady && __cbReady()` = true (tối đa 60 giây). Ghi lại dòng "Dữ liệu cập nhật lúc …".
2. `await __cbRelay()` phải trả {ok:true} (đưa tin nhắn cảnh báo + file Tong_sap_tre_leadtime_dd-mm-yyyy.xlsx lên trạm relay; luôn tính tất cả NCC, 30 ngày booking gần nhất).
3. preview_start https://chat.zalo.me/ (phải đăng nhập/QR thì dừng, báo anh Quý). git clone --depth 1 https://github.com/khovanhcm/report-ncc rồi chạy NGUYÊN VĂN tools/zalo-send.js bằng javascript_tool trên tab Zalo. `await __zaloLoad()` phải = 1 (ncc 'CẢNH BÁO LEADTIME').
4. `await __zaloOpen('My Phone')` (false thì tìm "My Phone" ở ô Tìm kiếm, click đúng liên hệ). Kiểm tra `__zaloChat()==='My Phone'`; khác thì KHÔNG gửi.
5. `await __zaloStage(0)` — bỏ qua textOk; kiểm tra `document.getElementById('richInput').innerText` có "cảnh báo đơn trễ LeadTime" và có 1 file Excel đính kèm. `__zaloSend()`, chờ 4 giây, chụp màn hình xác nhận.
6. SendUserMessage: đã gửi My Phone lúc mấy giờ, dữ liệu lúc mấy giờ. Lỗi thì PushNotification.
