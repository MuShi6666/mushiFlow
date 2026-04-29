import React, { useState, useEffect, useCallback, useRef } from 'react';
import ReactFlow, {
  addEdge,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  useReactFlow,
} from 'react-flow-renderer';
import { toPng, toJpeg, toSvg } from 'html-to-image';
import axios from 'axios';
import FlowContext from './FlowContext';
import ContextMenu from './components/ContextMenu';
import StartNode from './components/StartNode';
import EndNode from './components/EndNode';
import ProcessNode from './components/ProcessNode';
import DecisionNode from './components/DecisionNode';
import IONode from './components/IONode';
import TextNode from './components/TextNode';

const nodeTypes = {
  startNode: StartNode,
  endNode: EndNode,
  processNode: ProcessNode,
  decisionNode: DecisionNode,
  ioNode: IONode,
  textNode: TextNode,
};

const nodeTypeOptions = [
  { type: 'startNode', label: '开始', color: '#4caf50', defaultText: '开始' },
  { type: 'endNode', label: '结束', color: '#f44336', defaultText: '结束' },
  { type: 'processNode', label: '处理', color: '#2196f3', defaultText: '处理' },
  { type: 'decisionNode', label: '判断', color: '#ff9800', defaultText: '条件?' },
  { type: 'ioNode', label: '输入/输出', color: '#9c27b0', defaultText: 'I/O' },
  { type: 'textNode', label: '文字', color: '#607d8b', defaultText: '文字内容' },
];

const MAX_HISTORY = 80;

const FlowChartInner = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const reactFlowWrapper = useRef(null);
  const { project } = useReactFlow();

  // ── 历史记录 ──
  const historyRef = useRef([]);
  const idxRef = useRef(-1);
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  const skipRef = useRef(false);

  nodesRef.current = nodes;
  edgesRef.current = edges;

  const pushSnapshot = useCallback(() => {
    if (skipRef.current) { skipRef.current = false; return; }
    const s = {
      n: JSON.parse(JSON.stringify(nodesRef.current)),
      e: JSON.parse(JSON.stringify(edgesRef.current)),
    };
    const h = historyRef.current;
    historyRef.current = h.slice(0, idxRef.current + 1);
    historyRef.current.push(s);
    if (historyRef.current.length > MAX_HISTORY) historyRef.current.shift();
    idxRef.current = historyRef.current.length - 1;
  }, []);

  const restore = useCallback((snap) => {
    skipRef.current = true;
    setNodes(snap.n);
    skipRef.current = true;
    setEdges(snap.e);
  }, [setNodes, setEdges]);

  const undo = useCallback(() => {
    if (idxRef.current <= 0) return;
    idxRef.current--;
    restore(historyRef.current[idxRef.current]);
  }, [restore]);

  const redo = useCallback(() => {
    if (idxRef.current >= historyRef.current.length - 1) return;
    idxRef.current++;
    restore(historyRef.current[idxRef.current]);
  }, [restore]);

  // ── 剪贴板 ──
  const clipboardRef = useRef(null);

  // ── 右键菜单 ──
  const [menu, setMenu] = useState(null);

  // ── 初始化 ──
  useEffect(() => {
    axios.get('http://localhost:5000/api/flow')
      .then(res => {
        const n = res.data.nodes || [];
        const e = res.data.edges || [];
        skipRef.current = true;
        setNodes(n);
        skipRef.current = true;
        setEdges(e);
        historyRef.current = [{ n: JSON.parse(JSON.stringify(n)), e: JSON.parse(JSON.stringify(e)) }];
        idxRef.current = 0;
      })
      .catch(err => console.error('Failed to load:', err));
  }, []); // eslint-disable-line

  // ── 快捷键（全局） ──
  useEffect(() => {
    const handler = (e) => {
      // 如果正在编辑文字，不拦截
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.ctrlKey && !e.shiftKey && e.key === 'z') { e.preventDefault(); undo(); }
      if (e.ctrlKey && e.shiftKey && (e.key === 'Z' || e.key === 'z')) { e.preventDefault(); redo(); }
      if (e.ctrlKey && e.key === 'y') { e.preventDefault(); redo(); }

      // Delete 键删除选中的节点和边
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const selNodes = nodesRef.current.filter(n => n.selected);
        const selEdges = edgesRef.current.filter(ed => ed.selected);
        if (selNodes.length === 0 && selEdges.length === 0) return;
        const removeNodeIds = new Set(selNodes.map(n => n.id));
        setNodes(nds => nds.filter(n => !removeNodeIds.has(n.id)));
        setEdges(eds => eds.filter(ed => !removeNodeIds.has(ed.source) && !removeNodeIds.has(ed.target) && !ed.selected));
        setTimeout(() => pushSnapshot(), 0);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo, setNodes, setEdges, pushSnapshot]);

  // ── 点击空白处关闭菜单 ──
  useEffect(() => {
    const close = () => setMenu(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  // ── 节点变化 ──
  const onNodeDragStop = useCallback(() => pushSnapshot(), [pushSnapshot]);

  const handleNodesChange = useCallback((changes) => {
    onNodesChange(changes);
    if (changes.some(c => c.type !== 'position')) {
      setTimeout(() => pushSnapshot(), 0);
    }
  }, [onNodesChange, pushSnapshot]);

  const handleEdgesChange = useCallback((changes) => {
    onEdgesChange(changes);
    if (changes.some(c => c.type === 'remove')) {
      setTimeout(() => pushSnapshot(), 0);
    }
  }, [onEdgesChange, pushSnapshot]);

  // ── 连线 ──
  const onConnect = useCallback(
    (params) => {
      setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#2196f3' } }, eds));
      setTimeout(() => pushSnapshot(), 0);
    },
    [setEdges, pushSnapshot]
  );

  // ── 右键菜单事件 ──
  const onNodeContextMenu = useCallback((event, node) => {
    event.preventDefault();
    event.stopPropagation();
    setMenu({ x: event.clientX, y: event.clientY, type: 'node', nodeId: node.id, node });
  }, []);

  const onEdgeContextMenu = useCallback((event, edge) => {
    event.preventDefault();
    event.stopPropagation();
    setMenu({ x: event.clientX, y: event.clientY, type: 'edge', edgeId: edge.id, edge });
  }, []);

  const onPaneContextMenu = useCallback((event) => {
    event.preventDefault();
    setMenu({ x: event.clientX, y: event.clientY, type: 'pane' });
  }, []);

  // ── 右键菜单操作 ──
  const handleCopy = useCallback(() => {
    if (!menu?.node) return;
    clipboardRef.current = JSON.parse(JSON.stringify(menu.node));
    setMenu(null);
  }, [menu]);

  const handlePaste = useCallback(() => {
    if (!clipboardRef.current || !menu) return;
    const clip = clipboardRef.current;
    const newNode = {
      ...clip,
      id: `node_${Date.now()}`,
      position: { x: clip.position.x + 30, y: clip.position.y + 30 },
      selected: false,
    };
    setNodes((nds) => [...nds, newNode]);
    setMenu(null);
    setTimeout(() => pushSnapshot(), 0);
  }, [menu, setNodes, pushSnapshot]);

  const handleCut = useCallback(() => {
    if (!menu?.node) return;
    clipboardRef.current = JSON.parse(JSON.stringify(menu.node));
    const nodeId = menu.nodeId;
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
    setMenu(null);
    setTimeout(() => pushSnapshot(), 0);
  }, [menu, setNodes, setEdges, pushSnapshot]);

  const handleDelete = useCallback(() => {
    if (!menu) return;
    if (menu.type === 'edge' && menu.edgeId) {
      setEdges((eds) => eds.filter((e) => e.id !== menu.edgeId));
    } else if (menu.type === 'node' && menu.nodeId) {
      const nodeId = menu.nodeId;
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
    }
    setMenu(null);
    setTimeout(() => pushSnapshot(), 0);
  }, [menu, setNodes, setEdges, pushSnapshot]);

  // ── 拖放 ──
  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow/type');
      const label = event.dataTransfer.getData('application/reactflow/label');
      if (!type) return;
      const bounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = project({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      });
      setNodes((nds) => [...nds, {
        id: `node_${Date.now()}`,
        type,
        position,
        data: { label },
        style: { width: 150, height: 50 },
      }]);
      setTimeout(() => pushSnapshot(), 0);
    },
    [project, setNodes, pushSnapshot]
  );

  // ── 更新节点文字 ──
  const updateNodeLabel = useCallback((nodeId, label) => {
    setNodes((nds) =>
      nds.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, label } } : n))
    );
    setTimeout(() => pushSnapshot(), 0);
  }, [setNodes, pushSnapshot]);

  // ── 更新节点大小（支持任意方向缩放） ──
  // dirs: { n, s, w, e } 布尔值，表示从哪个方向缩放
  const updateNodeSize = useCallback((nodeId, dx, dy, dirs) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id !== nodeId) return n;
        const curW = typeof n.style?.width === 'number' ? n.style.width : 150;
        const curH = typeof n.style?.height === 'number' ? n.style.height : 50;
        let newW = curW;
        let newH = curH;
        let posDx = 0;
        let posDy = 0;
        if (dirs.e) { newW += dx; }
        if (dirs.w) { newW -= dx; posDx += dx; }
        if (dirs.s) { newH += dy; }
        if (dirs.n) { newH -= dy; posDy += dy; }
        newW = Math.max(60, newW);
        newH = Math.max(36, newH);
        return {
          ...n,
          position: { x: n.position.x + posDx, y: n.position.y + posDy },
          style: { ...n.style, width: newW, height: newH },
        };
      })
    );
  }, [setNodes]);

  const onResizeStop = useCallback(() => pushSnapshot(), [pushSnapshot]);

  // ── 保存 ──
  const saveFlow = () => {
    axios.post('http://localhost:5000/api/flow', { nodes, edges })
      .then(() => alert('流程图已保存'))
      .catch(err => console.error('Failed to save:', err));
  };

  // ── 导出通用方法 ──
  const getExportOptions = () => ({
    backgroundColor: '#fafafa',
    pixelRatio: 2,
    filter: (node) => {
      // 排除 minimap、controls 等辅助 UI
      if (node?.classList?.contains('react-flow__minimap')) return false;
      if (node?.classList?.contains('react-flow__controls')) return false;
      if (node?.classList?.contains('react-flow__attribution')) return false;
      return true;
    },
  });

  const download = (dataUrl, filename) => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const exportAs = async (format) => {
    const el = document.querySelector('.react-flow');
    if (!el) return;
    const ts = new Date().toISOString().slice(0, 19).replace(/[:\-T]/g, '');
    const opts = getExportOptions();
    try {
      let dataUrl, filename;
      if (format === 'png') {
        dataUrl = await toPng(el, opts);
        filename = `mushiFlow_${ts}.png`;
      } else if (format === 'jpg') {
        dataUrl = await toJpeg(el, { ...opts, quality: 0.95 });
        filename = `mushiFlow_${ts}.jpg`;
      } else if (format === 'svg') {
        dataUrl = await toSvg(el, opts);
        filename = `mushiFlow_${ts}.svg`;
      }
      if (dataUrl) download(dataUrl, filename);
    } catch (err) {
      console.error('Export failed:', err);
      alert('导出失败，请重试');
    }
  };

  const exportJSON = () => {
    const data = JSON.stringify({ nodes, edges }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const ts = new Date().toISOString().slice(0, 19).replace(/[:\-T]/g, '');
    download(url, `mushiFlow_${ts}.json`);
    URL.revokeObjectURL(url);
  };

  const importJSON = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          if (data.nodes && data.edges) {
            skipRef.current = true;
            setNodes(data.nodes);
            skipRef.current = true;
            setEdges(data.edges);
            pushSnapshot();
          }
        } catch {
          alert('文件格式错误');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <FlowContext.Provider value={{ updateNodeLabel, updateNodeSize, onResizeStop }}>
      <div className="flowchart-layout">
        <div className="sidebar">
          <div className="logo">mushiFlow</div>
          <p className="sidebar-hint">拖拽到画布中</p>
          {nodeTypeOptions.map((opt) => (
            <div
              key={opt.type}
              className="sidebar-node"
              style={{ borderLeftColor: opt.color }}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData('application/reactflow/type', opt.type);
                event.dataTransfer.setData('application/reactflow/label', opt.defaultText);
                event.dataTransfer.effectAllowed = 'move';
              }}
            >
              <span className="sidebar-node-dot" style={{ backgroundColor: opt.color }} />
              {opt.label}
            </div>
          ))}
          <div className="sidebar-divider" />
          <button className="btn-undo" onClick={undo}>撤回</button>
          <button className="btn-redo" onClick={redo}>重做</button>
          <div className="sidebar-divider" />
          <button className="btn-save" onClick={saveFlow}>保存流程图</button>
          <button className="btn-export" onClick={() => exportAs('png')}>导出 PNG</button>
          <button className="btn-export" onClick={() => exportAs('jpg')}>导出 JPG</button>
          <button className="btn-export" onClick={() => exportAs('svg')}>导出 SVG</button>
          <button className="btn-export" onClick={exportJSON}>导出 JSON</button>
          <button className="btn-import" onClick={importJSON}>导入 JSON</button>
          <div className="sidebar-shortcuts">
            <h4>快捷键</h4>
            <p><kbd>Ctrl</kbd>+<kbd>Z</kbd> 撤回</p>
            <p><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> 重做</p>
            <p>右键菜单删除/复制</p>
            <p>双击文字可编辑</p>
            <p><kbd>Ctrl</kbd> 显示缩放点</p>
            <h4 style={{ marginTop: 10 }}>导出</h4>
            <p>PNG / JPG / SVG / JSON</p>
          </div>
        </div>

        <div className="flowchart-canvas" ref={reactFlowWrapper} tabIndex={0}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={handleNodesChange}
            onEdgesChange={handleEdgesChange}
            onConnect={onConnect}
            onNodeDragStop={onNodeDragStop}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onNodeContextMenu={onNodeContextMenu}
            onEdgeContextMenu={onEdgeContextMenu}
            onPaneContextMenu={onPaneContextMenu}
            nodeTypes={nodeTypes}
            deleteKeyCode={null}
            fitView
          >
            <MiniMap />
            <Controls />
            <Background />
          </ReactFlow>

          {menu && (
            <ContextMenu
              x={menu.x}
              y={menu.y}
              type={menu.type}
              onCopy={handleCopy}
              onPaste={handlePaste}
              onCut={handleCut}
              onDelete={handleDelete}
              canPaste={!!clipboardRef.current}
              onClose={() => setMenu(null)}
            />
          )}
        </div>
      </div>
    </FlowContext.Provider>
  );
};

const FlowChart = () => (
  <ReactFlowProvider>
    <FlowChartInner />
  </ReactFlowProvider>
);

export default FlowChart;
