
---

# 流程图绘制网页项目文档 (React + Node.js)

## 项目简介

这是一个基于 **React + Node.js** 的流程图绘制网页应用，功能包括：

* 拖拽节点
* 节点连线
* 保存与加载流程图数据
* 可扩展功能：自定义节点类型、连线样式、导出图片、协作编辑

技术栈：

* 前端：React, React Flow, Axios
* 后端：Node.js, Express
* 数据存储：JSON 文件（可替换为 MongoDB）
* 样式：CSS / SCSS

---

## 项目结构

```text
flowchart-app/
├── backend/          
│   ├── index.js      
│   └── routes/
│       └── flow.js   
├── frontend/         
│   ├── package.json
│   └── src/
│       ├── App.js
│       ├── FlowChart.js
│       └── components/
│           ├── CustomNode.js
│           └── CustomEdge.js
└── README.md
```

---

## 安装与运行

### 1. 克隆仓库

```bash
git clone <your-repo-url>
cd flowchart-app
```

### 2. 安装后端依赖并启动

```bash
cd backend
npm install
node index.js
```

访问后端：`http://localhost:5000`

### 3. 安装前端依赖并启动

```bash
cd ../frontend
npm install
npm start
```

访问前端：`http://localhost:3000`

---

## 后端示例 (Node.js + Express)

**backend/index.js**

```javascript
const express = require('express');
const cors = require('cors');
const flowRouter = require('./routes/flow');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/flow', flowRouter);

app.listen(5000, () => {
  console.log('Server running on http://localhost:5000');
});
```

**backend/routes/flow.js**

```javascript
const express = require('express');
const fs = require('fs');
const router = express.Router();
const FILE_PATH = './flowData.json';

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
```

---

## 前端示例 (React + React Flow)

**frontend/src/FlowChart.js**

```javascript
import React, { useState, useEffect, useCallback } from 'react';
import ReactFlow, {
  addEdge,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState
} from 'react-flow-renderer';
import axios from 'axios';
import CustomNode from './components/CustomNode';

const nodeTypes = { customNode: CustomNode };

const FlowChart = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/api/flow')
      .then(res => {
        setNodes(res.data.nodes || []);
        setEdges(res.data.edges || []);
      });
  }, [setNodes, setEdges]);

  const onConnect = useCallback((params) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#2196f3' } }, eds)), [setEdges]);

  const saveFlow = () => axios.post('http://localhost:5000/api/flow', { nodes, edges });

  // 导出图片
  const exportFlowImage = () => {
    const svgElement = document.querySelector('.react-flow');
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'flowchart.png';
      a.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div style={{ height: 600 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
      >
        <MiniMap />
        <Controls />
        <Background />
      </ReactFlow>
      <button onClick={saveFlow}>保存流程图</button>
      <button onClick={exportFlowImage}>导出图片</button>
    </div>
  );
};

export default FlowChart;
```

**frontend/src/components/CustomNode.js**

```javascript
import React from 'react';

const CustomNode = ({ data }) => {
  return (
    <div style={{ padding: 10, border: '2px solid #2196f3', borderRadius: 5, backgroundColor: '#e3f2fd' }}>
      <strong>{data.label}</strong>
    </div>
  );
};

export default CustomNode;
```

**frontend/src/App.js**

```javascript
import React from 'react';
import FlowChart from './FlowChart';

function App() {
  return (
    <div>
      <h1>流程图绘制网页</h1>
      <FlowChart />
    </div>
  );
}

export default App;
```

---

## 可扩展功能说明

1. **节点类型**

   * 可使用自定义节点（CustomNode），支持不同样式和行为。
   * `nodeTypes` 属性可注册多个节点类型。

2. **连线样式**

   * 可在 `onConnect` 中自定义 `animated`, `style` 或 `label`。
   * 支持箭头、虚线、颜色变化等。

3. **导出图片**

   * 使用 SVG 转 Canvas，再导出 PNG。
   * 可在按钮点击事件中触发导出。

4. **协作编辑**

   * 可集成 WebSocket（如 Socket.IO）实现多人实时编辑。
   * 前端接收更新广播，更新 nodes 和 edges 状态。

5. **其他拓展**

   * 数据库存储：MongoDB / MySQL
   * 节点拖拽约束、分组节点、折叠节点
   * 导出为 JSON 或 PDF

---

