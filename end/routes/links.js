import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

const LINK_STATUS = {
  PENDING: 0,
  APPROVED: 1,
  REJECTED: 2
};

const validateEmail = (email) => {
  if (!email) return true;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validateUrl = (url) => {
  if (!url) return false;
  try {
    new URL(url);
    return true;
  } catch {
    const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
    return urlRegex.test(url);
  }
};

const ensureUrlProtocol = (url) => {
  if (!url) return url;
  const trimmedUrl = url.trim();
  if (!trimmedUrl) return trimmedUrl;
  if (trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')) {
    return trimmedUrl;
  }
  return 'https://' + trimmedUrl;
};

// 获取所有已通过审核的友链（公开访问）
router.get('/', (req, res) => {
  const sql = 'SELECT * FROM links WHERE status = ? ORDER BY created_at DESC';
  
  db.all(sql, [LINK_STATUS.APPROVED], (err, rows) => {
    if (err) {
      console.error('获取友链失败:', err.message);
      return res.status(500).json({
        ec: '-1',
        em: '获取友链失败'
      });
    }
    
    res.json({
      ec: '0',
      em: '获取友链成功',
      data: rows
    });
  });
});

// 获取所有友链（包括所有状态，需要管理员权限）
router.get('/all', authenticateToken, requireAdmin, (req, res) => {
  const sql = 'SELECT * FROM links ORDER BY created_at DESC';
  
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('获取所有友链失败:', err.message);
      return res.status(500).json({
        ec: '-1',
        em: '获取友链失败'
      });
    }
    
    res.json({
      ec: '0',
      em: '获取友链成功',
      data: rows
    });
  });
});

// 获取待审核的友链申请（需要管理员权限）
router.get('/pending', authenticateToken, requireAdmin, (req, res) => {
  const sql = 'SELECT * FROM links WHERE status = ? ORDER BY created_at DESC';
  
  db.all(sql, [LINK_STATUS.PENDING], (err, rows) => {
    if (err) {
      console.error('获取待审核友链失败:', err.message);
      return res.status(500).json({
        ec: '-1',
        em: '获取待审核友链失败'
      });
    }
    
    res.json({
      ec: '0',
      em: '获取待审核友链成功',
      data: rows
    });
  });
});

// 获取已拒绝的友链申请（需要管理员权限）
router.get('/rejected', authenticateToken, requireAdmin, (req, res) => {
  const sql = 'SELECT * FROM links WHERE status = ? ORDER BY updated_at DESC';
  
  db.all(sql, [LINK_STATUS.REJECTED], (err, rows) => {
    if (err) {
      console.error('获取已拒绝友链失败:', err.message);
      return res.status(500).json({
        ec: '-1',
        em: '获取已拒绝友链失败'
      });
    }
    
    res.json({
      ec: '0',
      em: '获取已拒绝友链成功',
      data: rows
    });
  });
});

// 提交友链申请（公开访问）
router.post('/', (req, res) => {
  const { link_name, link_link, link_icon, link_describe, link_email } = req.body;
  
  if (!link_name || !link_name.trim()) {
    return res.status(400).json({
      ec: '-1',
      em: '网站名称不能为空'
    });
  }
  
  if (!link_link || !link_link.trim()) {
    return res.status(400).json({
      ec: '-1',
      em: '网站地址不能为空'
    });
  }
  
  if (!validateUrl(link_link)) {
    return res.status(400).json({
      ec: '-1',
      em: '网站地址格式不正确，请输入有效的URL（如：https://example.com）'
    });
  }
  
  if (link_email && !validateEmail(link_email)) {
    return res.status(400).json({
      ec: '-1',
      em: '邮箱格式不正确，请输入有效的邮箱地址'
    });
  }
  
  if (link_icon && !validateUrl(link_icon)) {
    return res.status(400).json({
      ec: '-1',
      em: '网站图标地址格式不正确，请输入有效的URL'
    });
  }
  
  const id = uuidv4();
  const status = LINK_STATUS.PENDING;
  const processedLinkLink = ensureUrlProtocol(link_link);
  const processedLinkIcon = link_icon ? ensureUrlProtocol(link_icon) : null;
  
  const sql = `
    INSERT INTO links (id, link_name, link_link, link_icon, link_describe, link_email, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  
  db.run(sql, [id, link_name.trim(), processedLinkLink, processedLinkIcon, link_describe?.trim(), link_email?.trim(), status], (err) => {
    if (err) {
      console.error('提交友链申请失败:', err.message);
      return res.status(500).json({
        ec: '-1',
        em: '提交友链申请失败'
      });
    }
    
    res.json({
      ec: '0',
      em: '友链申请成功，等待审核',
      data: {
        id,
        link_name: link_name.trim(),
        link_link: processedLinkLink,
        link_icon: processedLinkIcon,
        link_describe: link_describe?.trim(),
        link_email: link_email?.trim(),
        status
      }
    });
  });
});

// 审核通过友链（需要管理员权限）
router.put('/:id/approve', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  
  const sql = `
    UPDATE links 
    SET status = ?, updated_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `;
  
  db.run(sql, [LINK_STATUS.APPROVED, id], function(err) {
    if (err) {
      console.error('审核通过友链失败:', err.message);
      return res.status(500).json({
        ec: '-1',
        em: '审核通过友链失败'
      });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({
        ec: '-1',
        em: '友链申请不存在'
      });
    }
    
    res.json({
      ec: '0',
      em: '友链审核通过成功'
    });
  });
});

// 审核拒绝友链（需要管理员权限，拒绝后保留记录）
router.put('/:id/reject', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  
  const sql = `
    UPDATE links 
    SET status = ?, updated_at = CURRENT_TIMESTAMP 
    WHERE id = ? AND status = ?
  `;
  
  db.run(sql, [LINK_STATUS.REJECTED, id, LINK_STATUS.PENDING], function(err) {
    if (err) {
      console.error('拒绝友链申请失败:', err.message);
      return res.status(500).json({
        ec: '-1',
        em: '拒绝友链申请失败'
      });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({
        ec: '-1',
        em: '待审核的友链申请不存在'
      });
    }
    
    res.json({
      ec: '0',
      em: '友链申请已拒绝'
    });
  });
});

// 更新友链状态（通用接口，需要管理员权限）
router.put('/:id/status', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const validStatuses = [LINK_STATUS.PENDING, LINK_STATUS.APPROVED, LINK_STATUS.REJECTED];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      ec: '-1',
      em: '状态值无效'
    });
  }
  
  const sql = `
    UPDATE links 
    SET status = ?, updated_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `;
  
  db.run(sql, [status, id], function(err) {
    if (err) {
      console.error('更新友链状态失败:', err.message);
      return res.status(500).json({
        ec: '-1',
        em: '更新友链状态失败'
      });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({
        ec: '-1',
        em: '友链不存在'
      });
    }
    
    res.json({
      ec: '0',
      em: '更新友链状态成功'
    });
  });
});

// 删除友链（需要管理员权限）
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  
  const sql = 'DELETE FROM links WHERE id = ?';
  
  db.run(sql, [id], function(err) {
    if (err) {
      console.error('删除友链失败:', err.message);
      return res.status(500).json({
        ec: '-1',
        em: '删除友链失败'
      });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({
        ec: '-1',
        em: '友链不存在'
      });
    }
    
    res.json({
      ec: '0',
      em: '删除友链成功'
    });
  });
});

export default router;
