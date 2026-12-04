# Đặc Tả Chi Tiết Bố Cục Trang Chủ (Landing Page)

Tài liệu này mô tả cấu trúc chi tiết, các thành phần giao diện (UI) và luồng chức năng (UX) của trang chủ website tra cứu từ vựng và thuyết minh văn hóa - ẩm thực Việt Nam đa ngôn ngữ.

---

## 2.1. Phần đầu trang (Header)

Khu vực điều hướng cố định ở đầu trang, giúp người dùng dễ dàng truy cập các tính năng cốt lõi.

* **Logo và Slogan:**
  * **Vị trí:** Góc trên bên trái.
  * **Nội dung:** Thể hiện nhận diện thương hiệu và thông điệp chính của website.
* **Thanh tìm kiếm (Search Bar):**
  * **Vị trí:** Đặt ngay cạnh khu vực Logo và Slogan.
  * **Chức năng:** Cho phép người dùng tìm kiếm bằng văn bản theo tên món ăn, phong tục, lễ hội, công trình kiến trúc hoặc các từ khóa liên quan.
* **Thanh điều hướng (Navigation Bar):**
  * Bao gồm các danh mục chính:
    1. **Ẩm thực** *(Cuisine)*
    2. **Văn hóa** *(Culture)*
    3. **Kiến trúc** *(Architecture - được triển khai chi tiết ở phần Nội dung chính)*
* **Khu vực tiện ích & Tài khoản (Góc trên bên phải):**
  * **Nút chuyển đổi giao diện (Theme Toggle):** Cho phép bật/tắt mượt mà giữa Chế độ Sáng (Light Mode) và Chế độ Tối (Dark Mode).
  * **Nút Đăng nhập (Login Button):**
    * **Hành động:** Bấm vào sẽ mở Popup đăng nhập bằng email cá nhân.
    * **Quyền lợi sau khi đăng nhập:** Mở khóa 4 tính năng nâng cao:
      1. Lưu từ vựng yêu thích.
      2. Viết ghi chú riêng trên thẻ từ vựng.
      3. Tải kịch bản thuyết minh (định dạng PDF/Word) hoặc lưu Bookmark.
      4. Gửi đề xuất bản dịch mới / Bình chọn (Upvote) cho các đóng góp cộng đồng.

---

## 2.2. Phần giới thiệu website (Hero Section)

Đặt ngay bên dưới Header, đóng vai trò thu hút sự chú ý và cung cấp công cụ tra cứu nhanh.

* **Thông tin định danh:**
  * Tên website và thông điệp (slogan) nổi bật.
  * Đoạn giới thiệu ngắn gọn về mục đích, chức năng cốt lõi của nền tảng.
* **Giá trị cốt lõi (Value Proposition):**
  * Nêu bật lợi ích thực tế: hỗ trợ tra cứu từ vựng chuyên ngành, tìm hiểu chiều sâu ý nghĩa văn hóa và cung cấp sẵn nội dung thuyết minh đa ngôn ngữ phục vụ giao tiếp hoặc hướng dẫn khách du lịch.
* **Yếu tố thị giác:**
  * Hình ảnh/đồ họa minh họa đặc sắc liên quan đến văn hóa và con người Việt Nam.
* **Công cụ tìm kiếm thông minh:**
  * **Ô nhập từ khóa:** Tích hợp tính năng gợi ý từ tự động (Autocomplete) ngay khi người dùng đang gõ.
  * **Nút Tìm kiếm bằng hình ảnh:** Biểu tượng máy ảnh đặt trong/cạnh thanh tìm kiếm. Khi bấm vào sẽ mở Popup cho phép người dùng chọn thử các ảnh món ăn mẫu để nhận diện.

---

## 2.3. Phần nội dung chính (Main Content)

Trình bày kho dữ liệu văn hóa - ẩm thực theo từng danh mục. Toàn bộ nội dung hỗ trợ đa ngôn ngữ: **Tiếng Việt, Tiếng Anh, Tiếng Trung, Tiếng Hàn, Tiếng Nhật, Tiếng Pháp**.

> **Lưu ý triển khai giai đoạn đầu (MVP):** Mỗi danh mục trước mắt triển khai **01 ví dụ tiêu biểu** để kiểm thử giao diện, chức năng tìm kiếm, thẻ từ vựng và khả năng chuyển đổi ngôn ngữ trước khi mở rộng quy mô dữ liệu.

### A. Danh mục Ẩm thực (Cuisine)
* **Phân loại nhóm:**
  * Món ăn đường phố *(Street Food)*.
  * Món ăn truyền thống *(Traditional Dishes)*.
* **Cấu trúc chi tiết mỗi mục:**
  * Tên món ăn bằng tiếng Việt và tên gọi tương ứng trong các ngôn ngữ hỗ trợ.
  * Nút phát âm thanh (Audio) hướng dẫn cách đọc chuẩn.
  * Hình ảnh minh họa thực tế, sắc nét.
  * Bộ từ vựng chuyên sâu liên quan đến tên món, nguyên liệu và phương pháp chế biến.
  * Bài viết giới thiệu, mô tả đặc điểm hương vị và ý nghĩa văn hóa bằng tiếng Việt.
  * Hệ thống **Tabs chuyển đổi ngôn ngữ** để xem ngay nội dung thuyết minh tương ứng bằng các ngôn ngữ khác.

### B. Danh mục Văn hóa & Kiến trúc (Culture & Architecture)
* **Phân loại nhóm Văn hóa:**
  * Phong tục, tập quán.
  * Lễ hội truyền thống.
  * Trang phục truyền thống.
* **Phân loại nhóm Công trình kiến trúc tiêu biểu:**
  * Công trình kiến trúc truyền thống.
  * Di tích lịch sử và công trình văn hóa.
* **Cấu trúc chi tiết mỗi mục:**
  * Tên phong tục / lễ hội / trang phục / công trình kiến trúc.
  * Hình ảnh minh họa đặc trưng.
  * Bộ từ vựng liên quan (thuật ngữ văn hóa, chi tiết kiến trúc đặc trưng...).
  * Nút phát âm thanh (Audio) hướng dẫn cách đọc.
  * Văn bản giới thiệu lịch sử, nguồn gốc, đặc điểm và giá trị văn hóa bằng tiếng Việt.
  * Hệ thống **Tabs chuyển đổi ngôn ngữ** để xem bản dịch và nội dung thuyết minh bằng các ngôn ngữ khác.

---

## 2.4. Chức năng học tập & Thư viện tương tác

### 1. Quản lý tài khoản & Danh sách yêu thích
* **Chế độ khách (Guest):** Không bắt buộc đăng nhập khi truy cập, tìm kiếm và đọc nội dung cơ bản trên website.
* **Chế độ thành viên:** Đăng nhập bằng email cá nhân để lưu trữ từ vựng, thuật ngữ hoặc đoạn thuyết minh cần thiết vào **Danh sách yêu thích**, đi kèm khu vực quản lý riêng giúp người dùng thuận tiện ôn tập lại.

### 2. Thẻ từ vựng tương tác (Flipcard)
Thiết kế dạng thẻ lật 2 mặt trực quan:
* **Mặt trước:**
  * Hình ảnh minh họa món ăn / di tích.
  * Nhãn (Tag) phân loại chủ đề.
  * Tên gốc tiếng Việt.
  * Nút Loa (Audio phát âm mẫu).
  * Biểu tượng gợi ý thao tác lật thẻ.
* **Mặt sau:**
  * Tên dịch tương ứng theo ngôn ngữ đang chọn.
  * Phiên âm chuẩn quốc tế (IPA / Pinyin / Romaji...).
  * Đoạn giải thích ngắn gọn về hương vị, cách chế biến hoặc ý nghĩa văn hóa.
  * **2 nút chức năng cá nhân hóa:**
    * *Lưu vào danh sách yêu thích* (Icon Trái tim).
    * *Ghi chú riêng* (Note).
    * *(Lưu ý: Bấm vào 2 nút này khi chưa đăng nhập sẽ kích hoạt Popup yêu cầu đăng nhập).*

### 3. Thư viện kịch bản thuyết minh (Script Library)
* **Phân loại theo tình huống thực tế:**
  1. Dẫn tour thực tế.
  2. Giới thiệu bàn ăn.
  3. Giao lưu văn hóa quốc tế.
* **Tính năng hiển thị & Luyện tập:**
  * Hiển thị nội dung kịch bản mẫu dạng song ngữ / đa ngôn ngữ (tích hợp nút chuyển đổi biến thể ngôn ngữ linh hoạt).
  * Thanh trình phát **Audio mẫu** để người dùng nghe thử, luyện phát âm và ngữ điệu.
* **Công cụ tiện ích:**
  * **Nút Trích xuất / Tải xuống:** Hỗ trợ tải về định dạng PDF hoặc Word.
  * **Nút Bookmark:** Lưu kịch bản để xem ngoại tuyến.
  * *(Lưu ý: Bấm vào 2 nút này khi chưa đăng nhập sẽ kích hoạt Popup yêu cầu đăng nhập).*

---

## 2.5. Lợi ích sản phẩm (Value Proposition Cards)

Trình bày dưới dạng **4 thẻ thông tin** nổi bật, tập trung giải thích giá trị thực tiễn mang lại cho người dùng (thay vì chỉ liệt kê tính năng):

1. **Tiết kiệm 60–80% thời gian tra cứu:**
   * Gom toàn bộ hệ thống thuật ngữ chuẩn xác về một nơi duy nhất, loại bỏ sự bất tiện khi phải tra chéo giữa từ điển, Google Dịch và nhiều nguồn blog rời rạc.
2. **Truyền tải đúng "cái hồn" văn hóa:**
   * Giải quyết trực diện khó khăn của **82% sinh viên** khi dịch tên món ăn và **78%** khi giới thiệu di tích nhờ hệ thống giải thích cặn kẽ nguồn gốc, nguyên liệu và điển tích đi kèm.
3. **Tự tin dẫn tour & giao lưu quốc tế:**
   * Hỗ trợ luyện tập phát âm và ngữ điệu chuẩn xác trước khi thực chiến nhờ thư viện kịch bản mẫu tích hợp sẵn file nghe (Audio) đa ngôn ngữ.
4. **An tâm về độ chuẩn học thuật:**
   * Nội dung được biên soạn bởi sinh viên chuyên ngành ngôn ngữ, bình chọn bởi cộng đồng và được **kiểm duyệt chuyên môn bởi giảng viên các khoa tại ULIS** (Trường Đại học Ngoại ngữ - ĐHQGHN).

---

## 2.6. Cộng đồng đóng góp & Kiểm duyệt chuyên môn

Tạo dựng niềm tin và tính tương tác học thuật trên nền tảng:

* **Giao diện mô phỏng đóng góp:** Hiển thị danh sách một số bài đề xuất thuật ngữ tiêu biểu từ sinh viên.
* **Tương tác & Xác thực:**
  * Khu vực bình luận thảo luận ngắn gọn dưới mỗi đề xuất.
  * Gắn huy hiệu/nhãn nổi bật: **"Đã được Giảng viên ULIS kiểm duyệt"**.
* **Nút hành động:**
  * **Nút Bình chọn (Upvote):** Đánh giá tính hữu ích của bản dịch.
  * **Nút `+ Đề xuất bản dịch mới`:** Mở form đóng góp thuật ngữ mới.
  * *(Lưu ý: Bấm vào các nút tương tác này khi chưa đăng nhập sẽ bật Popup yêu cầu đăng nhập).*

---

## 2.7. Đánh giá trang web (Social Proof & Ratings)

Khu vực hiển thị mức độ hài lòng của người dùng với bố cục trực quan:

* **Thẻ điểm nhấn chính (Màu đỏ nổi bật):**
  * Tiêu đề: **"Mức hài lòng tổng thể"**.
  * Điểm số: **4.9 / 5.0** kèm biểu tượng **5 ngôi sao**.
* **3 thẻ chỉ số thành phần đi kèm:**
  1. **Giao diện dễ dùng**
  2. **Nội dung hữu ích**
  3. **Hỗ trợ đa ngôn ngữ**

---

## 2.8. Form đồng hành cùng dự án (Call to Action)

Khu vực kêu gọi sự tham gia phát triển cộng đồng từ người dùng:

* **Các trường nhập liệu (Input fields):**
  * **Họ và tên** *(Text input - Bắt buộc)*
  * **Email liên hệ** *(Email input - Bắt buộc)*
  * **Vai trò tham gia** *(Dropdown / Select box)*:
    * Người dùng thử
    * Đóng góp nội dung
    * Kiểm tra bản dịch
    * Hướng dẫn viên du lịch
    * Khác
  * **Lời nhắn / Đề xuất** *(Textarea)*
* **Kiểm tra dữ liệu (Validation):** Hệ thống hiển thị thông báo lỗi rõ ràng nếu người dùng bỏ trống các trường thông tin bắt buộc hoặc nhập sai định dạng email.

---

## 2.9. Phần cuối trang (Footer)

Khu vực kết thúc trang, cung cấp thông tin liên hệ và kênh phản hồi chính thức:

* **Thông tin liên hệ:** Email dự án, số điện thoại hỗ trợ và liên kết tới các kênh mạng xã hội chính thức của nhóm phát triển.
* **Kênh góp ý nhanh:** Liên kết dẫn tới **Google Forms**, cho phép người dùng gửi nhận xét, đề xuất bổ sung dữ liệu mới hoặc báo cáo lỗi bản dịch.
* **Bản quyền:** Tên website và thông tin bản quyền sở hữu trí tuệ của dự án.