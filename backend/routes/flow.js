const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const FILE_PATH = path.join(__dirname, '..', 'flowData.json');

// 获取流程图数据
router.get('/', (req, res) => {
  const data = fs.existsSync(FILE_PATH)
    ? JSON.parse(fs.readFileSync(FILE_PATH, 'utf8'))
    : { nodes: [], edges: [] };
  res.json(data);
});

// 保存流程图数据
router.post('/', (req, res) => {
  fs.writeFileSync(FILE_PATH, JSON.stringify(req.body, null, 2));
  res.json({ status: 'ok' });
});

module.exports = router;
