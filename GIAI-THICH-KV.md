# 📚 Cloudflare KV là gì?

## 🎯 Định nghĩa đơn giản

**Cloudflare KV** (Key-Value) là một **cơ sở dữ liệu đơn giản** dạng Key-Value (khóa-giá trị) của Cloudflare.

### Ví dụ dễ hiểu:
```
Key (Khóa)          →  Value (Giá trị)
─────────────────────────────────────────
"abc12345"          →  {
                        "images": [
                          "https://.../abc12345/0.jpg",
                          "https://.../abc12345/1.jpg"
                        ],
                        "createdAt": 1703123456789
                      }
```

- **Key**: Là một chuỗi text (ví dụ: share ID `"abc12345"`)
- **Value**: Là dữ liệu bất kỳ (JSON, text, binary...)

## 🔍 KV vs R2 - Sự khác biệt

| Tính năng | **Cloudflare KV** | **Cloudflare R2** |
|-----------|-------------------|-------------------|
| **Mục đích** | Lưu metadata nhỏ, tra cứu nhanh | Lưu file lớn (ảnh, video) |
| **Dung lượng** | Nhỏ (vài KB đến vài MB) | Lớn (GB, TB) |
| **Tốc độ** | Rất nhanh (milliseconds) | Chậm hơn (seconds) |
| **Giá** | Miễn phí: 100K reads/tháng | Miễn phí: 10GB storage |
| **Ví dụ** | Lưu danh sách URL ảnh | Lưu file ảnh thực tế |
| **Giống như** | Bảng tra cứu, index | Kho lưu trữ file |

## 🎄 KV được dùng như thế nào trong project này?

### Flow hoạt động:

```
1. User upload ảnh
   ↓
2. Ảnh được lưu vào R2 (file thực tế)
   → R2: abc12345/0.jpg, abc12345/1.jpg
   ↓
3. Metadata được lưu vào KV (danh sách URL)
   → KV Key: "abc12345"
   → KV Value: {
       "images": [
         "https://.../abc12345/0.jpg",
         "https://.../abc12345/1.jpg"
       ],
       "createdAt": 1703123456789
     }
   ↓
4. User nhận share link: ?share=abc12345
   ↓
5. Khi ai đó mở link, app tra KV với key "abc12345"
   ↓
6. Lấy danh sách URL ảnh từ KV
   ↓
7. Hiển thị ảnh từ R2
```

### Tại sao cần cả 2?

**Nếu chỉ dùng R2:**
- ❌ Làm sao biết share ID `abc12345` có bao nhiêu ảnh?
- ❌ Làm sao biết ảnh nào thuộc share nào?
- ❌ Phải quét toàn bộ bucket để tìm (chậm, tốn tiền)

**Dùng KV + R2:**
- ✅ Tra KV với key `abc12345` → lấy ngay danh sách URL (nhanh)
- ✅ Biết chính xác share nào có ảnh gì
- ✅ Có thể set expiration (30 ngày tự xóa)
- ✅ R2 chỉ lưu file, KV chỉ lưu metadata (tách biệt rõ ràng)

## 📝 Dữ liệu lưu trong KV

Trong project này, mỗi share link lưu:

```json
{
  "images": [
    "https://pub-xxxxx.r2.dev/abc12345/0.jpg",
    "https://pub-xxxxx.r2.dev/abc12345/1.jpg",
    "https://pub-xxxxx.r2.dev/abc12345/2.jpg"
  ],
  "createdAt": 1703123456789
}
```

- **Key**: Share ID (ví dụ: `"abc12345"`)
- **Value**: JSON object chứa:
  - `images`: Mảng các URL ảnh
  - `createdAt`: Timestamp khi tạo

## ⏰ Tự động hết hạn

KV hỗ trợ **TTL (Time To Live)** - tự động xóa sau một thời gian:

```javascript
// Lưu với expiration 30 ngày (2592000 giây)
?expiration_ttl=2592000
```

Sau 30 ngày:
- ✅ KV tự động xóa metadata
- ⚠️ R2 vẫn còn file (cần xóa thủ công nếu muốn)

## 💰 Chi phí

### Free Tier (Miễn phí):
- **KV Reads**: 100,000 lần/tháng
- **KV Writes**: 1,000 lần/tháng
- **KV Storage**: 1 GB

### Trong project này:
- Mỗi share link = 1 write (khi upload)
- Mỗi lần mở share link = 1 read
- Mỗi share ~ 1-2 KB metadata

→ **Rất khó vượt free tier** trừ khi có hàng nghìn share links!

## 🔧 Cách sử dụng trong code

### 1. Lưu vào KV (khi upload xong):
```javascript
// api/complete-upload.ts
async function storeInKV(shareId: string, imageUrls: string[]) {
  const data = {
    images: imageUrls,
    createdAt: Date.now(),
  };

  await fetch(
    `https://api.cloudflare.com/.../kv/namespaces/${KV_NAMESPACE_ID}/values/${shareId}?expiration_ttl=2592000`,
    {
      method: 'PUT',
      body: JSON.stringify(data),
    }
  );
}
```

### 2. Đọc từ KV (khi mở share link):
```javascript
// api/share.ts
async function getFromKV(shareId: string) {
  const response = await fetch(
    `https://api.cloudflare.com/.../kv/namespaces/${KV_NAMESPACE_ID}/values/${shareId}`,
    { method: 'GET' }
  );
  return await response.json();
}
```

## 🆚 So sánh với các giải pháp khác

| Giải pháp | Ưu điểm | Nhược điểm |
|-----------|---------|------------|
| **KV** | Nhanh, rẻ, có TTL | Chỉ lưu metadata nhỏ |
| **Database (PostgreSQL)** | Linh hoạt, query phức tạp | Đắt, cần server, setup phức tạp |
| **localStorage** | Miễn phí, dễ | Chỉ trong 1 browser, giới hạn 5-10MB |
| **Firebase Firestore** | Realtime, dễ dùng | Đắt khi scale, phụ thuộc Google |

## ✅ Tóm tắt

**Cloudflare KV trong project này:**
1. ✅ Lưu **metadata** của share links (danh sách URL ảnh)
2. ✅ Tra cứu **rất nhanh** bằng share ID
3. ✅ Tự động **hết hạn sau 30 ngày**
4. ✅ **Miễn phí** cho hầu hết use cases
5. ✅ **Đơn giản** hơn database truyền thống

**Không dùng KV để:**
- ❌ Lưu file ảnh (dùng R2)
- ❌ Lưu dữ liệu lớn (dùng R2)
- ❌ Query phức tạp (dùng Database)

---

**Kết luận**: KV là "bảng tra cứu" nhanh, R2 là "kho lưu trữ" lớn. Kết hợp cả 2 tạo ra hệ thống mạnh mẽ và hiệu quả! 🚀

