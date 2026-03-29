"use client";

export function Footer() {
  const links = {
    left: ["How It Works", "Features", "FAQ", "Pricing"],
    center: ["X (Twitter)", "LinkedIn", "Instagram", "Discord"],
    right: ["Privacy Policy", "Terms of Service", "Cookie Policy", "Support"],
  };

  return (
    <footer style={{
      background: 'linear-gradient(rgb(69,145,252) 16.5%, rgb(109,173,248) 101.15%)',
      borderRadius: '13px 13px 0 0',
      position: 'relative',
      overflow: 'hidden',
      paddingTop: '64px',
    }}>
      {/* Giant wordmark behind content */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        pointerEvents: 'none', zIndex: 0, overflow: 'hidden',
      }}>
        <span style={{
          fontSize: 'clamp(120px, 20vw, 240px)',
          fontWeight: 700,
          color: 'rgba(255,255,255,0.22)',
          lineHeight: 0.85,
          letterSpacing: '-0.03em',
          userSelect: 'none',
          whiteSpace: 'nowrap',
        }}>
          Webild
        </span>
      </div>

      {/* Link columns */}
      <div style={{
        position: 'relative', zIndex: 10,
        maxWidth: '1152px', margin: '0 auto', padding: '0 24px',
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px',
        paddingBottom: 'clamp(80px, 12vw, 160px)',
      }}>
        {Object.entries(links).map(([col, items]) => (
          <div key={col} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {items.map(item => (
              <a
                key={item}
                href="#"
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  color: 'rgba(255,255,255,0.9)', fontSize: '15px',
                  textDecoration: 'none', transition: 'color 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = 'white')}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.9)')}
              >
                <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '16px' }}>›</span>
                {item}
              </a>
            ))}
          </div>
        ))}
      </div>
    </footer>
  );
}
