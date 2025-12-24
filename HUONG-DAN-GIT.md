# 🚀 Hướng Dẫn Tạo Git Repository Mới

Hướng dẫn tạo remote Git repository mới cho project Christmas Tree.

## 📋 Bước 1: Tạo Repository trên GitHub/GitLab/Bitbucket

### Option A: GitHub (Khuyến nghị)

1. **Đăng nhập GitHub**: https://github.com
2. **Tạo repository mới**:
   - Click **"+"** → **"New repository"**
   - Repository name: `christmas-tree` (hoặc tên bạn muốn)
   - Description: `Grand Luxury Interactive Christmas Tree - 3D Web App`
   - Chọn **Public** hoặc **Private**
   - **KHÔNG** check "Initialize with README" (vì đã có code)
   - Click **"Create repository"**

3. **Copy repository URL**:
   - HTTPS: `https://github.com/username/christmas-tree.git`
   - SSH: `git@github.com:username/christmas-tree.git`

### Option B: GitLab

1. **Đăng nhập GitLab**: https://gitlab.com
2. **Tạo project mới**:
   - Click **"New project"** → **"Create blank project"**
   - Project name: `christmas-tree`
   - Visibility: Public hoặc Private
   - Click **"Create project"**

3. **Copy repository URL** từ trang project

### Option C: Bitbucket

1. **Đăng nhập Bitbucket**: https://bitbucket.org
2. **Tạo repository mới**:
   - Click **"Create"** → **"Repository"**
   - Repository name: `christmas-tree`
   - Access level: Public hoặc Private
   - Click **"Create repository"**

3. **Copy repository URL**

## 📋 Bước 2: Cấu Hình Git Local

### 2.1. Kiểm tra trạng thái hiện tại

```bash
cd /Users/phuhoang/SourceCode/christmas-tree
git status
```

### 2.2. Thêm các file mới vào git

```bash
# Thêm các file mới
git add GIAI-THICH-KV.md
git add HUONG-DAN-CLOUDFLARE.md
git add HUONG-DAN-GIT.md
git add scripts/check-cloudflare-config.js
git add env.example
git add package.json
git add package-lock.json

# Kiểm tra lại
git status
```

### 2.3. Commit các thay đổi

```bash
git commit -m "Add Cloudflare setup guides and config checker script"
```

## 📋 Bước 3: Thay Đổi Remote Repository

### Option 1: Thay đổi remote hiện tại (Nếu muốn dùng repo mới)

```bash
# Xóa remote cũ
git remote remove origin

# Thêm remote mới (thay YOUR_USERNAME và YOUR_REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Hoặc dùng SSH (nếu đã setup SSH key)
git remote add origin git@github.com:YOUR_USERNAME/YOUR_REPO_NAME.git

# Kiểm tra
git remote -v
```

### Option 2: Thêm remote mới (Giữ remote cũ)

```bash
# Thêm remote mới với tên khác
git remote add new-origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Push lên remote mới
git push -u new-origin main
```

## 📋 Bước 4: Push Code Lên Remote

### 4.1. Push lần đầu

```bash
# Push code lên remote (thay main bằng branch của bạn nếu khác)
git push -u origin main
```

Nếu gặp lỗi "remote already exists", dùng:

```bash
# Force push (cẩn thận, sẽ ghi đè remote)
git push -u origin main --force
```

### 4.2. Xác thực (nếu cần)

- **HTTPS**: Nhập username và Personal Access Token (không phải password)
- **SSH**: Cần setup SSH key trước

## 📋 Bước 5: Verify

1. **Kiểm tra remote**:
   ```bash
   git remote -v
   ```

2. **Kiểm tra trên web**:
   - Mở repository trên GitHub/GitLab
   - Xem code đã được push chưa

## 🔐 Bảo Mật - Quan Trọng!

### ✅ Đã được bảo vệ (trong .gitignore):
- `.env.local` - File cấu hình local
- `cloudflare.env` - File cấu hình Cloudflare
- `*.env` - Tất cả file .env
- `node_modules/` - Dependencies
- `dist/` - Build files

### ⚠️ KHÔNG commit:
- ❌ File `.env.local`
- ❌ File `cloudflare.env`
- ❌ Credentials, API keys
- ❌ File ảnh trong `public/photos/` (nếu có)

### ✅ Nên commit:
- ✅ `env.example` - Template file
- ✅ Source code
- ✅ Documentation
- ✅ `package.json`, `package-lock.json`

## 🔄 Workflow Hàng Ngày

### Khi có thay đổi mới:

```bash
# 1. Xem thay đổi
git status

# 2. Thêm file vào staging
git add .

# 3. Commit
git commit -m "Mô tả thay đổi"

# 4. Push lên remote
git push
```

### Tạo branch mới:

```bash
# Tạo và chuyển sang branch mới
git checkout -b feature/new-feature

# Làm việc, commit...

# Push branch mới lên remote
git push -u origin feature/new-feature
```

## 🆘 Troubleshooting

### Lỗi: "remote origin already exists"

```bash
# Xem remote hiện tại
git remote -v

# Xóa remote cũ
git remote remove origin

# Thêm remote mới
git remote add origin NEW_REPO_URL
```

### Lỗi: "Authentication failed"

**HTTPS:**
- Dùng Personal Access Token thay vì password
- Tạo token: GitHub → Settings → Developer settings → Personal access tokens

**SSH:**
- Setup SSH key: https://docs.github.com/en/authentication/connecting-to-github-with-ssh

### Lỗi: "Permission denied"

- Kiểm tra bạn có quyền write vào repository
- Kiểm tra repository là Public hoặc bạn được invite

### Lỗi: "Large files detected"

```bash
# Nếu có file lớn, thêm vào .gitignore
echo "large-file.zip" >> .gitignore
git rm --cached large-file.zip
git commit -m "Remove large file"
```

## 📝 Checklist

- [ ] Đã tạo repository trên GitHub/GitLab/Bitbucket
- [ ] Đã copy repository URL
- [ ] Đã cấu hình remote (xóa cũ hoặc thêm mới)
- [ ] Đã commit các file mới
- [ ] Đã push code lên remote
- [ ] Đã verify trên web
- [ ] Đã kiểm tra .gitignore bảo vệ file nhạy cảm

## 🎉 Hoàn Thành!

Sau khi hoàn thành, bạn sẽ có:
- ✅ Remote repository mới trên GitHub/GitLab/Bitbucket
- ✅ Code đã được push lên remote
- ✅ Có thể clone, share, collaborate với người khác

---

**Lưu ý**: Nếu bạn muốn tôi tự động setup, hãy cung cấp:
1. Repository URL mới
2. Bạn muốn thay đổi remote hiện tại hay tạo remote mới?

