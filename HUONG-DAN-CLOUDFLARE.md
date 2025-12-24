# 🚀 Hướng Dẫn Cấu Hình Cloudflare R2 & KV

Hướng dẫn chi tiết để cấu hình Cloudflare R2 (lưu trữ ảnh) và KV (lưu metadata) cho ứng dụng Christmas Tree.

## 📋 Bước 1: Tạo Cloudflare R2 Bucket

### 1.1. Đăng nhập Cloudflare Dashboard
- Truy cập: https://dash.cloudflare.com
- Đăng nhập vào tài khoản của bạn

### 1.2. Tạo R2 Bucket
1. Vào **R2** trong menu bên trái
2. Click **Create bucket**
3. Đặt tên bucket: `christmas-tree-photos`
4. Chọn location gần bạn nhất
5. Click **Create bucket**

### 1.3. Bật Public Access cho R2 Bucket
1. Vào bucket `christmas-tree-photos` vừa tạo
2. Vào tab **Settings**
3. Tìm phần **Public Access** hoặc **Custom Domain**
4. Bật **Public Access** (nếu có)
5. Hoặc tạo **Custom Domain** (khuyến nghị):
   - Click **Connect Domain**
   - Chọn domain của bạn hoặc tạo subdomain (ví dụ: `photos.yourdomain.com`)
   - Lưu lại **Public URL** (sẽ có dạng: `https://pub-xxxxx.r2.dev` hoặc `https://photos.yourdomain.com`)

### 1.4. Tạo R2 API Token
1. Vào **Manage R2 API Tokens** (trong R2 dashboard)
2. Click **Create API token**
3. Đặt tên: `christmas-tree-upload`
4. Permissions: Chọn **Object Read & Write**
5. TTL: Để mặc định hoặc chọn thời gian phù hợp
6. Click **Create API Token**
7. **QUAN TRỌNG**: Copy và lưu lại:
   - **Access Key ID**
   - **Secret Access Key** (chỉ hiện 1 lần!)

## 📋 Bước 2: Tạo Cloudflare KV Namespace

### 2.1. Tạo KV Namespace
1. Vào **Workers & Pages** trong menu
2. Click tab **KV**
3. Click **Create a namespace**
4. Đặt tên: `christmas-tree-kv`
5. Click **Add**
6. Copy **Namespace ID** (sẽ có dạng: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)

### 2.2. Tạo KV API Token
1. Vào **My Profile** → **API Tokens**
2. Click **Create Token**
3. Chọn template: **Edit Cloudflare Workers** (hoặc custom)
4. Permissions cần thiết:
   - **Account** → **Cloudflare Workers** → **Edit**
   - **Account** → **Workers KV Storage** → **Edit**
5. Account Resources: Chọn account của bạn
6. Click **Continue to summary** → **Create Token**
7. Copy và lưu lại **API Token**

## 📋 Bước 3: Lấy Cloudflare Account ID

1. Vào dashboard chính của Cloudflare
2. Chọn domain bất kỳ (hoặc vào **Overview**)
3. Tìm **Account ID** ở sidebar bên phải (dưới phần Account)
4. Copy **Account ID** (sẽ có dạng: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)

## 📋 Bước 4: Cấu Hình File .env.local

1. Copy file `env.example` thành `.env.local`:
   ```bash
   cp env.example .env.local
   ```

2. Mở file `.env.local` và điền thông tin:

```env
# Cloudflare Account ID (lấy từ Bước 3)
CLOUDFLARE_ACCOUNT_ID=your_account_id_here

# R2 API Credentials (lấy từ Bước 1.4)
CLOUDFLARE_R2_ACCESS_KEY_ID=your_r2_access_key_id_here
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_r2_secret_access_key_here

# KV Namespace ID (lấy từ Bước 2.1)
CLOUDFLARE_KV_NAMESPACE_ID=your_kv_namespace_id_here

# KV API Token (lấy từ Bước 2.2)
CLOUDFLARE_KV_API_TOKEN=your_kv_api_token_here

# R2 Public URL (lấy từ Bước 1.3)
# Nếu dùng Custom Domain: https://photos.yourdomain.com
# Nếu dùng Public Access: https://pub-xxxxxxxxxxxxx.r2.dev
R2_PUBLIC_URL=https://pub-xxxxxxxxxxxxx.r2.dev
```

## 📋 Bước 5: Cấu Hình Vercel Environment Variables (Nếu deploy lên Vercel)

1. Vào Vercel Dashboard: https://vercel.com
2. Chọn project của bạn
3. Vào **Settings** → **Environment Variables**
4. Thêm tất cả các biến từ `.env.local`:
   - `CLOUDFLARE_ACCOUNT_ID`
   - `CLOUDFLARE_R2_ACCESS_KEY_ID`
   - `CLOUDFLARE_R2_SECRET_ACCESS_KEY`
   - `CLOUDFLARE_KV_NAMESPACE_ID`
   - `CLOUDFLARE_KV_API_TOKEN`
   - `R2_PUBLIC_URL`
5. Chọn **Environment**: Production, Preview, Development (hoặc tất cả)
6. Click **Save**

## 📋 Bước 6: Test Cấu Hình

### 6.1. Test Local (với Vercel CLI)
```bash
# Cài Vercel CLI nếu chưa có
npm i -g vercel

# Chạy local với Vercel environment
npm run dev:vercel
```

### 6.2. Test Upload
1. Mở browser: http://localhost:3000
2. Click "上传照片" (Upload Photos)
3. Chọn vài ảnh
4. Click "生成分享链接" (Generate Share Link)
5. Kiểm tra console để xem có lỗi không

### 6.3. Kiểm Tra R2 Bucket
1. Vào Cloudflare Dashboard → R2 → `christmas-tree-photos`
2. Xem có file mới được upload không (dạng `{shareId}/{index}.jpg`)

## 🔍 Troubleshooting

### Lỗi: "Failed to upload images"
- ✅ Kiểm tra R2 API credentials có đúng không
- ✅ Kiểm tra bucket name có đúng là `christmas-tree-photos`
- ✅ Kiểm tra R2 Public URL có đúng format không

### Lỗi: "Failed to store in KV"
- ✅ Kiểm tra KV Namespace ID có đúng không
- ✅ Kiểm tra KV API Token có quyền Edit không
- ✅ Kiểm tra Account ID có đúng không

### Lỗi: "Access Denied" khi truy cập ảnh
- ✅ Kiểm tra R2 Public Access đã bật chưa
- ✅ Kiểm tra R2_PUBLIC_URL có đúng không
- ✅ Nếu dùng Custom Domain, kiểm tra DNS đã cấu hình chưa

### Ảnh không hiển thị
- ✅ Kiểm tra CORS settings trong R2 bucket
- ✅ Kiểm tra R2_PUBLIC_URL có đúng format không
- ✅ Mở DevTools → Network tab để xem request có lỗi gì không

## 📝 Lưu Ý Quan Trọng

1. **Bảo mật**: 
   - KHÔNG commit file `.env.local` lên Git
   - File `.env.local` đã có trong `.gitignore`
   - Chỉ share credentials với người cần thiết

2. **Chi phí**:
   - Cloudflare R2: Miễn phí 10GB storage, 1M requests/tháng
   - Cloudflare KV: Miễn phí 100K reads, 1K writes/tháng
   - Vượt quota sẽ tính phí theo usage

3. **Expiration**:
   - Share links tự động hết hạn sau 30 ngày (2592000 giây)
   - Ảnh trong R2 không tự xóa, cần xóa thủ công nếu muốn

4. **Backup**:
   - Nên backup KV data định kỳ
   - R2 có versioning, có thể bật trong Settings

## ✅ Checklist Hoàn Thành

- [ ] R2 Bucket `christmas-tree-photos` đã tạo
- [ ] R2 Public Access đã bật hoặc Custom Domain đã setup
- [ ] R2 API Token đã tạo và lưu lại
- [ ] KV Namespace `christmas-tree-kv` đã tạo
- [ ] KV API Token đã tạo và lưu lại
- [ ] Cloudflare Account ID đã lấy
- [ ] File `.env.local` đã tạo và điền đầy đủ
- [ ] Vercel Environment Variables đã cấu hình (nếu deploy)
- [ ] Đã test upload thành công
- [ ] Đã test share link hoạt động

## 🎉 Hoàn Thành!

Sau khi hoàn thành tất cả các bước, ứng dụng của bạn sẽ:
- ✅ Upload ảnh lên Cloudflare R2
- ✅ Lưu metadata vào Cloudflare KV
- ✅ Tạo share links có thể truy cập công khai
- ✅ Tự động hết hạn sau 30 ngày

Chúc bạn thành công! 🎄✨

