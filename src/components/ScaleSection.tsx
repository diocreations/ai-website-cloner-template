export function ScaleSection() {
  return (
    <div style={{ position: 'relative' }}>
      {/* Gradient: light → dark */}
      <div style={{ height: '300px', background: 'linear-gradient(to bottom, #f5f8ff 0%, #000812 100%)' }} />

      <section style={{ background: '#000812', padding: '0 0 80px', color: 'white' }}>
        <div style={{ maxWidth: '1152px', margin: '0 auto', padding: '0 24px' }}>

          {/* Header row */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '48px' }}>
            <div>
              <p style={{ fontSize: '16px', color: '#4d96ff', margin: '0 0 8px' }}>Built-In Intelligence</p>
              <h2 style={{ fontSize: 'clamp(1.776rem,3vw,3rem)', fontWeight: 500, margin: 0, color: 'white' }}>
                Scale Without Changing Platforms
              </h2>
            </div>
            <button style={{
              background: 'linear-gradient(135deg, #4d96ff, #3080ff)',
              color: 'white', border: 'none', borderRadius: '13px',
              padding: '10px 28px', fontSize: '14px', cursor: 'pointer', whiteSpace: 'nowrap',
            }}>
              Get Started
            </button>
          </div>

          {/* Two feature cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

            {/* Card 1: Analytics */}
            <div style={{
              borderRadius: '16px', overflow: 'hidden',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}>
              <div style={{ aspectRatio: '16/10', overflow: 'hidden' }}>
                <img src="/landing/features/features1.webp" alt="Analytics dashboard"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ padding: '20px' }}>
                <p style={{ margin: 0, fontSize: '16px', color: 'white', lineHeight: 1.5 }}>
                  Track real-time visitors, and performance for every live website.
                </p>
              </div>
            </div>

            {/* Card 2: Lighthouse */}
            <div style={{
              borderRadius: '16px', overflow: 'hidden',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}>
              <div style={{ aspectRatio: '16/10', overflow: 'hidden' }}>
                <img src="/landing/features/features2.webp" alt="Google Lighthouse scores"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ padding: '20px' }}>
                <p style={{ margin: 0, fontSize: '16px', color: 'white', lineHeight: 1.5 }}>
                  AI-driven SEO optimization that boosts your sites traffic and reach.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
