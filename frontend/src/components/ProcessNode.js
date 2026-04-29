import React from 'react';
import { Handle, Position } from 'react-flow-renderer';
import EditableLabel from './EditableLabel';
import ResizeDots from './ResizeDots';
import { useFlowContext } from '../FlowContext';

const ProcessNode = ({ id, data, selected }) => {
  const { updateNodeLabel } = useFlowContext();

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: 8,
      border: '2px solid #2196f3',
      borderRadius: 5,
      backgroundColor: '#e3f2fd',
      textAlign: 'center',
      fontSize: 12,
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxSizing: 'border-box',
    }}>
      <Handle type="target" position={Position.Top} id="top" />
      <Handle type="source" position={Position.Right} id="right" />
      <EditableLabel value={data.label} onChange={(v) => updateNodeLabel(id, v)} />
      <Handle type="source" position={Position.Bottom} id="bottom" />
      <Handle type="source" position={Position.Left} id="left" />
      <ResizeDots nodeId={id} selected={selected} />
    </div>
  );
};

export default ProcessNode;
