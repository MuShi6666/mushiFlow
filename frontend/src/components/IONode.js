import React from 'react';
import { Handle, Position } from 'react-flow-renderer';
import EditableLabel from './EditableLabel';
import ResizeDots from './ResizeDots';
import { useFlowContext } from '../FlowContext';

const IONode = ({ id, data, selected }) => {
  const { updateNodeLabel } = useFlowContext();

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: '8px 16px',
      border: '2px solid #9c27b0',
      backgroundColor: '#f3e5f5',
      textAlign: 'center',
      fontSize: 12,
      transform: 'skewX(-10deg)',
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxSizing: 'border-box',
    }}>
      <Handle type="target" position={Position.Top} id="top" />
      <Handle type="source" position={Position.Right} id="right" />
      <div style={{ transform: 'skewX(10deg)', width: '100%' }}>
        <EditableLabel value={data.label} onChange={(v) => updateNodeLabel(id, v)} />
      </div>
      <Handle type="source" position={Position.Bottom} id="bottom" />
      <Handle type="source" position={Position.Left} id="left" />
      <ResizeDots nodeId={id} selected={selected} />
    </div>
  );
};

export default IONode;
