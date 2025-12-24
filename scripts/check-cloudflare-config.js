/**
 * Script kiểm tra cấu hình Cloudflare
 * Chạy: node scripts/check-cloudflare-config.js
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

function checkEnvFile() {
  try {
    const envPath = join(rootDir, '.env.local');
    const envContent = readFileSync(envPath, 'utf-8');
    const envVars = {};
    
    envContent.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        if (key && valueParts.length > 0) {
          envVars[key.trim()] = valueParts.join('=').trim();
        }
      }
    });

    console.log('\n🔍 Kiểm tra cấu hình Cloudflare...\n');
    
    const requiredVars = [
      'CLOUDFLARE_ACCOUNT_ID',
      'CLOUDFLARE_R2_ACCESS_KEY_ID',
      'CLOUDFLARE_R2_SECRET_ACCESS_KEY',
      'CLOUDFLARE_KV_NAMESPACE_ID',
      'CLOUDFLARE_KV_API_TOKEN',
      'R2_PUBLIC_URL'
    ];

    let allValid = true;
    
    requiredVars.forEach(varName => {
      const value = envVars[varName];
      if (!value || value.includes('your_') || value.includes('here')) {
        console.log(`❌ ${varName}: CHƯA CẤU HÌNH`);
        allValid = false;
      } else {
        // Mask sensitive values
        const masked = varName.includes('SECRET') || varName.includes('TOKEN')
          ? value.substring(0, 8) + '...' + value.substring(value.length - 4)
          : value;
        console.log(`✅ ${varName}: ${masked}`);
      }
    });

    if (allValid) {
      console.log('\n✅ Tất cả biến môi trường đã được cấu hình!');
      console.log('\n📝 Lưu ý:');
      console.log('   - Kiểm tra R2 bucket name phải là: christmas-tree-photos');
      console.log('   - Kiểm tra KV namespace name phải là: christmas-tree-kv');
      console.log('   - Test upload để đảm bảo mọi thứ hoạt động\n');
    } else {
      console.log('\n❌ Vui lòng cấu hình các biến môi trường còn thiếu!');
      console.log('   Xem hướng dẫn trong: HUONG-DAN-CLOUDFLARE.md\n');
    }

    return allValid;
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.log('\n❌ File .env.local không tồn tại!');
      console.log('   Tạo file bằng cách: cp env.example .env.local\n');
    } else {
      console.error('\n❌ Lỗi khi đọc file .env.local:', error.message);
    }
    return false;
  }
}

// Test R2 connection (optional)
async function testR2Connection() {
  const envPath = join(rootDir, '.env.local');
  try {
    const envContent = readFileSync(envPath, 'utf-8');
    const envVars = {};
    
    envContent.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        if (key && valueParts.length > 0) {
          envVars[key.trim()] = valueParts.join('=').trim();
        }
      }
    });

    const accountId = envVars.CLOUDFLARE_ACCOUNT_ID;
    const accessKeyId = envVars.CLOUDFLARE_R2_ACCESS_KEY_ID;
    const secretAccessKey = envVars.CLOUDFLARE_R2_SECRET_ACCESS_KEY;

    if (!accountId || !accessKeyId || !secretAccessKey) {
      console.log('⚠️  Không thể test R2 connection (thiếu credentials)');
      return;
    }

    console.log('\n🔗 Đang test kết nối R2...');
    
    try {
      const { S3Client, ListBucketsCommand } = await import('@aws-sdk/client-s3');
      
      const s3Client = new S3Client({
        region: 'auto',
        endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });

      const command = new ListBucketsCommand({});
      const response = await s3Client.send(command);
      
      console.log('✅ Kết nối R2 thành công!');
      console.log(`   Tìm thấy ${response.Buckets?.length || 0} bucket(s)`);
      
      const targetBucket = response.Buckets?.find(b => b.Name === 'christmas-tree-photos');
      if (targetBucket) {
        console.log('✅ Bucket "christmas-tree-photos" đã tồn tại!');
      } else {
        console.log('⚠️  Bucket "christmas-tree-photos" chưa được tạo');
        console.log('   Tạo bucket trong Cloudflare Dashboard → R2');
      }
    } catch (error) {
      console.log('❌ Lỗi kết nối R2:', error.message);
      console.log('   Kiểm tra lại credentials trong .env.local');
    }
  } catch (error) {
    // Ignore if env file doesn't exist
  }
}

// Main
async function main() {
  const envValid = checkEnvFile();
  
  if (envValid) {
    await testR2Connection();
  }
}

main().catch(console.error);

