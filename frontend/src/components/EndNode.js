import React from 'react';
import { Handle, Position } from 'react-flow-renderer';
import EditableLabel from './EditableLabel';
import ResizeDots from './ResizeDots';
import { useFlowContext } from '../FlowContext';

const EndNode = ({ id, data, selected }) => {
  const { updateNodeLabel } = useFlowContext();

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: '8px 16px',
      border: '2px solid #f44336',
      borderRadius: 30,
      backgroundColor: '#ffebee',
      textAlign: 'center',
      fontWeight: 'bold',
      fontSize: 12,
      color: '#c62828',
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxSizing: 'border-box',
    }}>
      <Handle type="target" position={Position.Top} id="top" />
      <Handle type="target" position={Position.Right} id="right" />
      <EditableLabel value={data.label} onChange={(v) => updateNodeLabel(id, v)} />
      <Handle type="target" position={Position.Bottom} id="bottom" />
      <Handle type="target" position={Position.Left} id="left" />
      <ResizeDots nodeId={id} selected={selected} />
    </div>
  );
};

export default EndNode;
