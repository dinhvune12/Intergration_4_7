# Unified Web (Public posts + Moji chat)

## Bạn muốn:
- Xem posts không cần đăng nhập (SocialEcho)
- Tạo group + nhắn tin giống Discord (Moji)

✅ Web này làm được:
- Trang /posts gọi GET /posts/public-feed (không token)
- Trang /chat dùng Moji API (cần login để lấy Bearer token)

## 1) Chạy web
```bash
npm install
npm run dev
```
Mở: http://localhost:5173

## 2) Chạy 2 backend
- SocialEcho server: http://localhost:4000
- Moji backend: http://localhost:5001

## 3) BẮT BUỘC patch SocialEcho để có public feed
Trong zip có folder `server-patches/social/`:
- copy đè `server/routes/post.route.js`
- copy đè `server/controllers/post.controller.js`

Sau patch, endpoint public:
- GET /posts/public-feed?limit=20&skip=0

## 4) Moji CORS
Trong `Moji_JWT_Auth/backend/.env` đặt:
CLIENT_URL=http://localhost:5173


## Shell tạo post (frontend-only)
Trang /posts có form tạo post chỉ là UI (lưu localStorage), không gọi API tạo post.


## Chat vỏ (frontend-only)
Trang /chat có UI tạo server/channel và gửi tin nhắn lưu localStorage, không cần login.
