import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useFlowContext } from '../FlowContext';

const DOT = 10;

const corners = [
  { id: 'nw', cursor: 'nwse-resize', top: -DOT / 2, left: -DOT / 2, dirs: { n: true, w: true } },
  { id: 'ne', cursor: 'nesw-resize', top: -DOT / 2, right: -DOT / 2, dirs: { n: true, e: true } },
  { id: 'sw', cursor: 'nesw-resize', bottom: -DOT / 2, left: -DOT / 2, dirs: { s: true, w: true } },
  { id: 'se', cursor: 'nwse-resize', bottom: -DOT / 2, right: -DOT / 2, dirs: { s: true, e: true } },
];

const ResizeDots = ({ nodeId, selected }) => {
  const { updateNodeSize, onResizeStop } = useFlowContext();
  const [ctrlHeld, setCtrlHeld] = useState(false);
  const activeRef = useRef(false);
  const posRef = useRef(null);
  const dirsRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Control') setCtrlHeld(true); };
    const onKeyUp = (e) => { if (e.key === 'Control') setCtrlHeld(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const onDotMouseDown = useCallback((e, dirs) => {
    e.stopPropagation();
    e.preventDefault();
    activeRef.current = true;
    dirsRef.current = dirs;
    posRef.current = { x: e.clientX, y: e.clientY };

    const onMove = (ev) => {
      if (!activeRef.current || !posRef.current) return;
      const dx = ev.clientX - posRef.current.x;
      const dy = ev.clientY - posRef.current.y;
      posRef.current = { x: ev.clientX, y: ev.clientY };
      updateNodeSize(nodeId, dx, dy, dirsRef.current);
    };

    const onUp = () => {
      activeRef.current = false;
      dirsRef.current = null;
      posRef.current = null;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      if (onResizeStop) onResizeStop();
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [nodeId, updateNodeSize, onResizeStop]);

  if (!selected || !ctrlHeld) return null;

  return (
    <>
      {corners.map((c) => (
        <div
          key={c.id}
          className="nodrag"
          onMouseDown={(e) => onDotMouseDown(e, c.dirs)}
          style={{
            position: 'absolute',
            top: c.top,
            left: c.left,
            right: c.right,
            bottom: c.bottom,
            width: DOT,
            height: DOT,
            borderRadius: '50%',
            backgroundColor: '#2196f3',
            border: '2px solid white',
            cursor: c.cursor,
            zIndex: 20,
            boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
          }}
        />
      ))}
    </>
  );
};

export default ResizeDots;
