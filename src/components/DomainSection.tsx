export function DomainSection() {
  return (
    <div style={{ position: 'relative' }}>
      {/* Gradient transition: light → dark */}
      <div style={{
        height: '300px',
        background: 'linear-gradient(to bottom, #f5f8ff 0%, #000812 100%)',
      }} />

      {/* Dark section */}
      <div style={{ background: '#000812', padding: '80px 0 120px', textAlign: 'center' }}>
        <div style={{ maxWidth: '1152px', margin: '0 auto', padding: '0 24px' }}>

          <p style={{ fontSize: '16px', color: '#4d96ff', fontWeight: 400, margin: '0 0 12px' }}>
            Find the perfect domain
          </p>

          <h2 style={{
            fontSize: 'clamp(2.2rem,4.5vw,3.8rem)',
            fontWeight: 500, color: 'white', margin: '0 0 40px', lineHeight: 1.1
          }}>
            Secure Your Own Domain Today
          </h2>

          {/* Domain search box */}
          <div style={{
            maxWidth: '720px', margin: '0 auto',
            background: 'white', borderRadius: '13px',
            display: 'flex', alignItems: 'center', gap: '12px',
            padding: '16px 20px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
          }}>
            {/* Search icon */}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>

            <input
              type="text"
              placeholder="coffeeshop.cafe"
              readOnly
              style={{
                flex: 1, border: 'none', outline: 'none',
                fontSize: '18px', color: '#171717', background: 'transparent',
                fontFamily: 'inherit',
              }}
            />

            {/* Arrow icon */}
            <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="2">
                <path d="M7 17L17 7M17 7H7M17 7v10"/>
              </svg>
            </button>
          </div>

          {/* Transfer link */}
          <p style={{ marginTop: '16px', fontSize: '14px', color: 'rgba(255,255,255,0.5)' }}>
            Already Have One?{' '}
            <a href="#" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'underline' }}>
              Transfer Your Domain
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
