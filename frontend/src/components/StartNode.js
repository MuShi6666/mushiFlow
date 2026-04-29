import React from 'react';
import { Handle, Position } from 'react-flow-renderer';
import EditableLabel from './EditableLabel';
import ResizeDots from './ResizeDots';
import { useFlowContext } from '../FlowContext';

const StartNode = ({ id, data, selected }) => {
  const { updateNodeLabel } = useFlowContext();

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: '8px 16px',
      border: '2px solid #4caf50',
      borderRadius: 30,
      backgroundColor: '#e8f5e9',
      textAlign: 'center',
      fontWeight: 'bold',
      fontSize: 12,
      color: '#2e7d32',
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxSizing: 'border-box',
    }}>
      <Handle type="source" position={Position.Top} id="top" />
      <Handle type="source" position={Position.Right} id="right" />
      <EditableLabel value={data.label} onChange={(v) => updateNodeLabel(id, v)} />
      <Handle type="source" position={Position.Bottom} id="bottom" />
      <Handle type="source" position={Position.Left} id="left" />
      <ResizeDots nodeId={id} selected={selected} />
    </div>
  );
};

export default StartNode;
