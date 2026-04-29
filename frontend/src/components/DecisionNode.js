import React from 'react';
import { Handle, Position } from 'react-flow-renderer';
import EditableLabel from './EditableLabel';
import ResizeDots from './ResizeDots';
import { useFlowContext } from '../FlowContext';

const DecisionNode = ({ id, data, selected }) => {
  const { updateNodeLabel } = useFlowContext();

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* SVG diamond shape - no clip-path needed */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
      >
        <polygon points="50,0 100,50 50,100 0,50" fill="#ff9800" />
        <polygon points="50,3 97,50 50,97 3,50" fill="#fff3e0" />
      </svg>
      {/* Text */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 1,
      }}>
        <div style={{ pointerEvents: 'auto', fontSize: 12, textAlign: 'center' }}>
          <EditableLabel value={data.label} onChange={(v) => updateNodeLabel(id, v)} />
        </div>
      </div>
      {/* Handles at diamond vertices */}
      <Handle type="target" position={Position.Top} id="top" style={{ zIndex: 2 }} />
      <Handle type="source" position={Position.Right} id="right" style={{ zIndex: 2 }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ zIndex: 2 }} />
      <Handle type="source" position={Position.Left} id="left" style={{ zIndex: 2 }} />
      <ResizeDots nodeId={id} selected={selected} />
    </div>
  );
};

export default DecisionNode;
