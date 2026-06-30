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
      window.location.assign(block.action.value);
    }
  };

  const getShadowStyle = (shadow: string) => {
    switch (shadow) {
      case 'sm': return '0 1px 3px rgba(0,0,0,0.1)';
      case 'md': return '0 4px 6px rgba(0,0,0,0.15)';
      case 'lg': return '0 10px 15px rgba(0,0,0,0.2)';
      case 'glow': return '0 0 20px rgba(99, 102, 241, 0.25)';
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
    <div className="flex flex-col gap-5 w-full">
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
          cursor: hasAction ? 'pointer' : 'default',
        };

        const hoverClass = getHoverClass(block.styles.hoverEffect);

        return (
          <div 
            key={block.id}
            style={itemStyles}
            className={`rounded-xl px-6 transition-all duration-300 ${hoverClass}`}
            onClick={() => hasAction && handleBlockClick(block)}
          >
            {block.type === 'TEXT' && (
              <div 
                className="prose prose-slate max-w-none text-left"
                dangerouslySetInnerHTML={{ __html: block.content }}
              />
            )}

            {block.type === 'CONTAINER' && (
              <div 
                className="text-sm leading-relaxed whitespace-pre-wrap text-left"
                dangerouslySetInnerHTML={{ __html: block.content }}
              />
            )}

            {block.type === 'IMAGE' && (
              <img 
                src={block.content} 
                alt="CMS visual block element" 
                className={`max-w-full h-auto rounded-lg shadow-sm border border-slate-900/10 block ${
                  block.styles.textAlign === 'center' ? 'mx-auto' : block.styles.textAlign === 'right' ? 'ml-auto' : 'mr-auto'
                }`}
              />
            )}

            {block.type === 'BUTTON' && (
              <button 
                type="button" 
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-md pointer-events-none"
                style={{ margin: block.styles.textAlign === 'center' ? '0 auto' : block.styles.textAlign === 'right' ? '0 0 0 auto' : '0 auto 0 0', display: 'block' }}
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
