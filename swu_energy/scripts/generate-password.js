const bcrypt = require('bcrypt');

// 从命令行获取密码，如果没有则使用默认密码
const password = process.argv[2] || 'admin123';

// 生成 bcrypt 哈希
const hash = bcrypt.hashSync(password, 10);

console.log('='.repeat(60));
console.log('密码哈希生成工具');
console.log('='.repeat(60));
console.log(`原始密码: ${password}`);
console.log(`哈希值: ${hash}`);
console.log('='.repeat(60));
console.log('\n使用方法：');
console.log('1. 复制上面的哈希值');
console.log('2. 在数据库中更新用户的 password_hash 字段');
console.log('\nSQL 示例：');
console.log(`UPDATE user SET password_hash = '${hash}' WHERE username = 'admin';`);
console.log('='.repeat(60));
