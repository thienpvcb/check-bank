# Phase 1
# Áp dụng cho các role sau
    Admin
    User
# Ở chức năng nạp tiền : 
  +Tức là nạp tiền vào hệ thống hiện tại
    POPUP hiện ra gồm các thông tin : STK QR CODE Mệnh giá ngân hàng.
  +User nạp tiền Admin sẽ check thủ công và duyệt thủ công.
  +Admin có quyền tự nạp vào cho User thường.
  Rút tiền cũng tương tự.
  +Mỗi lệnh nạp hoặc rút đều có tgian timeout là 5 phút.
  +Sau 5p sẽ trạng thái timeout
# Kiểm tra số dư :
    Mỗi 1 tài khoản đều có 1 số dư sau nạp rút (*) cần valid khi không có số dư