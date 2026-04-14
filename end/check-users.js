import { db } from './config/database.js';

// 检查admin用户是否存在
const checkAdminUser = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT id, username, password, user_power_id FROM users WHERE username = ?';
    
    db.get(sql, ['admin'], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

// 检查所有用户
const checkAllUsers = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT id, username, password, user_power_id FROM users';
    
    db.all(sql, [], (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

// 运行检查
async function main() {
  try {
    console.log('=== 检查admin用户 ===');
    const adminUser = await checkAdminUser();
    console.log('Admin用户:', adminUser);
    
    console.log('\n=== 检查所有用户 ===');
    const allUsers = await checkAllUsers();
    console.log('所有用户:', allUsers);
  } catch (error) {
    console.error('检查用户失败:', error);
  }
}

main();