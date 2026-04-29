import React, { useState, useRef, useEffect } from 'react';

const EditableLabel = ({ value, onChange, style }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [fixedWidth, setFixedWidth] = useState(null);
  const inputRef = useRef(null);
  const spanRef = useRef(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const startEdit = (e) => {
    e.stopPropagation();
    e.preventDefault();
    // 在切换到 input 之前，测量 span 的宽度
    if (spanRef.current) {
      setFixedWidth(spanRef.current.offsetWidth);
    }
    setDraft(value);
    setEditing(true);
  };

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== value) onChange(trimmed);
    setEditing(false);
    setFixedWidth(null);
  };

  const cancel = () => {
    setDraft(value);
    setEditing(false);
    setFixedWidth(null);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); commit(); }
          if (e.key === 'Escape') cancel();
        }}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        style={{
          border: 'none',
          outline: '1px solid #2196f3',
          borderRadius: 2,
          background: 'rgba(255,255,255,0.8)',
          textAlign: 'center',
          fontSize: 'inherit',
          fontWeight: 'inherit',
          color: 'inherit',
          fontFamily: 'inherit',
          lineHeight: 'inherit',
          padding: '0 2px',
          width: fixedWidth != null ? fixedWidth : 'auto',
          boxSizing: 'content-box',
          ...style,
        }}
      />
    );
  }

  return (
    <span
      ref={spanRef}
      onDoubleClick={startEdit}
      style={{ cursor: 'text', whiteSpace: 'nowrap', ...style }}
    >
      {value}
    </span>
  );
};

export default EditableLabel;
