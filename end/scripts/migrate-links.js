import { db } from '../config/database.js';

const migrateDatabase = () => {
  return new Promise((resolve, reject) => {
    const checkColumnSql = `
      PRAGMA table_info(links)
    `;
    
    db.all(checkColumnSql, [], (err, rows) => {
      if (err) {
        console.error('检查表结构失败:', err.message);
        reject(err);
        return;
      }
      
      const hasEmailColumn = rows.some((row) => row.name === 'link_email');
      
      if (hasEmailColumn) {
        console.log('✅ link_email 字段已存在，无需迁移');
        resolve(true);
        return;
      }
      
      console.log('🔄 正在添加 link_email 字段...');
      
      const addColumnSql = `
        ALTER TABLE links ADD COLUMN link_email TEXT
      `;
      
      db.run(addColumnSql, [], (err) => {
        if (err) {
          console.error('添加 link_email 字段失败:', err.message);
          reject(err);
          return;
        }
        
        console.log('✅ link_email 字段添加成功');
        
        const updateDefaultStatusSql = `
          UPDATE links SET status = 1 WHERE status IS NULL
        `;
        
        db.run(updateDefaultStatusSql, [], (err) => {
          if (err) {
            console.error('更新默认状态失败:', err.message);
          } else {
            console.log('✅ 已将现有友链状态更新为已通过');
          }
          resolve(true);
        });
      });
    });
  });
};

migrateDatabase()
  .then(() => {
    console.log('✅ 数据库迁移完成');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ 数据库迁移失败:', error);
    process.exit(1);
  });
