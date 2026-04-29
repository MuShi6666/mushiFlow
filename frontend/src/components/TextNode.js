import React from 'react';
import { Handle, Position } from 'react-flow-renderer';
import EditableLabel from './EditableLabel';
import ResizeDots from './ResizeDots';
import { useFlowContext } from '../FlowContext';

const TextNode = ({ id, data, selected }) => {
  const { updateNodeLabel } = useFlowContext();

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: '6px 10px',
      backgroundColor: 'transparent',
      textAlign: 'left',
      position: 'relative',
      display: 'flex',
      alignItems: 'flex-start',
      boxSizing: 'border-box',
      fontSize: 12,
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

export default TextNode;
