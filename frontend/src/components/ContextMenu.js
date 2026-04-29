import React from 'react';

const ContextMenu = ({ x, y, type, onCopy, onPaste, onCut, onDelete, canPaste, onClose }) => {
  return (
    <>
      <div className="context-menu-overlay" onClick={onClose} onContextMenu={(e) => { e.preventDefault(); onClose(); }} />
      <div className="context-menu" style={{ left: x, top: y }}>
        {type === 'node' && (
          <>
            <div className="context-menu-item" onClick={onCopy}>复制</div>
            <div className={`context-menu-item${canPaste ? '' : ' disabled'}`} onClick={canPaste ? onPaste : undefined}>粘贴</div>
            <div className="context-menu-item" onClick={onCut}>剪切</div>
            <div className="context-menu-divider" />
          </>
        )}
        {type === 'pane' && (
          <>
            <div className={`context-menu-item${canPaste ? '' : ' disabled'}`} onClick={canPaste ? onPaste : undefined}>粘贴</div>
            <div className="context-menu-divider" />
          </>
        )}
        {(type === 'node' || type === 'edge') && (
          <div className="context-menu-item context-menu-danger" onClick={onDelete}>删除</div>
        )}
      </div>
    </>
  );
};

export default ContextMenu;
