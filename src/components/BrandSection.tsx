export function BrandSection() {
  return (
    <div style={{ position: 'relative' }}>
      {/* Gradient transition: dark → light */}
      <div style={{
        height: '300px',
        background: 'linear-gradient(to bottom, #000812 0%, #f5f8ff 100%)',
      }} />

      {/* Light section */}
      <section style={{ background: '#f5f8ff', padding: '0 0 80px' }}>
        <div style={{ maxWidth: '1152px', margin: '0 auto', padding: '0 24px' }}>

          {/* Header row */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '48px' }}>
            <div>
              <p style={{ fontSize: '16px', color: '#3080ff', margin: '0 0 8px' }}>
                Make it uniquely yours
              </p>
              <h2 style={{ fontSize: 'clamp(1.776rem,3vw,3rem)', fontWeight: 500, margin: 0, color: '#171717' }}>
                Bring Your Brand To Life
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

          {/* Two-column layout */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', alignItems: 'start' }}>

            {/* Left: image mosaic */}
            <div style={{
              borderRadius: '16px', overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
              background: 'linear-gradient(135deg, #e8f0ff, #c8d8ff)',
            }}>
              <img
                src="/landing/brand/brand1.webp"
                alt="Brand image mosaic"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>

            {/* Right: feature image + floating icons */}
            <div style={{ position: 'relative' }}>
              <div style={{
                borderRadius: '16px', overflow: 'hidden',
                boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
              }}>
                <img
                  src="/landing/brand/brand2.webp"
                  alt="Brand tools"
                  style={{ width: '100%', display: 'block', objectFit: 'cover' }}
                />
              </div>

              {/* Floating Perplexity-style icon (top-right) */}
              <div style={{
                position: 'absolute', top: '-20px', right: '-20px',
                width: '80px', height: '80px', borderRadius: '18px',
                background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 8px 32px rgba(139,92,246,0.4)',
              }}>
                {/* Starburst / asterisk icon */}
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5">
                  <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07"/>
                </svg>
              </div>

              {/* Floating leaf/nature icon (bottom-left of right column) */}
              <div style={{
                position: 'absolute', bottom: '20px', right: '-10px',
                width: '64px', height: '64px', borderRadius: '14px',
                background: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
              }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="1.5">
                  <path d="M12 22V12M12 12C12 7 17 2 22 2C22 7 17 12 12 12ZM12 12C12 7 7 2 2 2C2 7 7 12 12 12Z"/>
                </svg>
              </div>

              {/* Floating cursor/wand icon */}
              <div style={{
                position: 'absolute', bottom: '-10px', left: '20px',
                width: '56px', height: '56px', borderRadius: '12px',
                background: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
              }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="1.5">
                  <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/><path d="m13 13 6 6"/>
                </svg>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
