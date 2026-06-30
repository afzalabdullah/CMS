'use client';

interface Block {
  id: string;
  type: 'CONTAINER' | 'TEXT' | 'IMAGE' | 'BUTTON';
  content: string;
  styles: {
    paddingTop: number;
    paddingBottom: number;
    marginTop: number;
    marginBottom: number;
    textAlign: 'left' | 'center' | 'right';
    shadow: 'none' | 'sm' | 'md' | 'lg' | 'glow';
    hoverEffect: 'none' | 'lift' | 'grow' | 'glow';
    backgroundColor: string;
    textColor: string;
  };
  action: {
    type: 'LINK' | 'ALERT' | 'NONE';
    value: string;
  };
}

export default function BlockRenderer({ blocks }: { blocks: Block[] }) {
  const handleBlockClick = (block: Block) => {
    if (block.action.type === 'ALERT') {
      alert(block.action.value || 'Action trigger alert!');
    } else if (block.action.type === 'LINK' && block.action.value) {
      window.location.href = block.action.value;
    }
  };

  const getShadowStyle = (shadow: string) => {
    switch (shadow) {
      case 'sm': return '0 1px 3px rgba(0,0,0,0.2)';
      case 'md': return '0 4px 6px rgba(0,0,0,0.3)';
      case 'lg': return '0 10px 15px rgba(0,0,0,0.4)';
      case 'glow': return '0 0 20px rgba(59, 130, 246, 0.4)';
      default: return 'none';
    }
  };

  const getHoverClass = (hover: string) => {
    switch (hover) {
      case 'lift': return 'hover-lift';
      case 'grow': return 'hover-grow';
      case 'glow': return 'hover-glow';
      default: return '';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {blocks.map((block) => {
        const hasAction = block.action.type !== 'NONE';
        const itemStyles: React.CSSProperties = {
          paddingTop: block.styles.paddingTop + 'px',
          paddingBottom: block.styles.paddingBottom + 'px',
          marginTop: block.styles.marginTop + 'px',
          marginBottom: block.styles.marginBottom + 'px',
          textAlign: block.styles.textAlign,
          backgroundColor: block.styles.backgroundColor,
          color: block.styles.textColor,
          boxShadow: getShadowStyle(block.styles.shadow),
          borderRadius: '8px',
          paddingLeft: '24px',
          paddingRight: '24px',
          transition: 'all 0.2s ease',
          cursor: hasAction ? 'pointer' : 'default',
        };

        const hoverClass = getHoverClass(block.styles.hoverEffect);

        return (
          <div 
            key={block.id}
            style={itemStyles}
            className={hoverClass}
            onClick={() => hasAction && handleBlockClick(block)}
          >
            {block.type === 'TEXT' && (
              <h2 style={{ fontSize: '1.75rem', fontWeight: 700, margin: 0 }}>{block.content}</h2>
            )}

            {block.type === 'CONTAINER' && (
              <div style={{ fontSize: '1.1rem', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{block.content}</div>
            )}

            {block.type === 'IMAGE' && (
              <img 
                src={block.content} 
                alt="CMS block" 
                style={{ maxWidth: '100%', height: 'auto', borderRadius: '6px', display: 'block', margin: block.styles.textAlign === 'center' ? '0 auto' : '' }} 
              />
            )}

            {block.type === 'BUTTON' && (
              <button 
                type="button" 
                className="btn btn-primary"
                style={{ pointerEvents: 'none', margin: block.styles.textAlign === 'center' ? '0 auto' : '' }}
              >
                {block.content}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
