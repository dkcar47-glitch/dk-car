# DK CAR – website cho thuê xe điện tự lái

## Cấu trúc
- `index.html`, `style.css`, `app.js`: giao diện và chức năng (thường không cần sửa)
- `data/cars.json`: **tên xe, giá, mô tả, thông số, ảnh** – đây là file bạn sửa
- `images/`: logo; `images/cars/`: ảnh xe
- `vercel.json`: cấu hình bảo mật (CSP, HSTS, chặn nhúng iframe...)
- `robots.txt`, `sitemap.xml`: giúp Google tìm thấy trang

## Sửa giá, mô tả, ảnh
1. Vào repo trên GitHub → thư mục `data` → `cars.json` → biểu tượng cây bút.
2. Sửa (giá `p` là số VNĐ/ngày, ví dụ 550000) → **Commit changes**.
3. Vercel tự cập nhật trang sau khoảng 30 giây.
4. Thêm ảnh: vào `images/cars` → Add file → Upload files, rồi ghi `"img": "images/cars/vf3.jpg"` trong `cars.json`.

## Thay địa chỉ trang
Sau khi Vercel cấp địa chỉ thật (hoặc khi gắn tên miền riêng), tìm và thay `https://dk-car-bmt.vercel.app` ở: `index.html` (4 chỗ), `robots.txt`, `sitemap.xml`.
