export function HowItWorks() {
  const steps = [
    {
      img: '/landing/flow/flowcard1.webp',
      bold: 'Start with a single prompt',
      rest: ' and watch Webild turn your idea into a professional site tailored to your needs.',
    },
    {
      img: '/landing/flow/flowcard2.webp',
      bold: 'Customize anything',
      rest: ' on your site with a single click. Edit text, swap images, and move elements so everything feels made for you.',
    },
    {
      img: '/landing/flow/flowcard3.webp',
      bold: 'Launch your site',
      rest: ' in seconds with your own domain. Enjoy free built in hosting and go live without ever leaving Webild.',
    },
  ];

  return (
    <section style={{ background: '#f5f8ff', padding: '80px 0' }}>
      <div style={{ maxWidth: '1152px', margin: '0 auto', padding: '0 24px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            marginBottom: '48px',
          }}
        >
          <div>
            <p style={{ fontSize: '16px', color: '#3080ff', margin: '0 0 8px' }}>How It Works</p>
            <h2
              style={{
                fontSize: 'clamp(1.776rem, 3vw, 3rem)',
                fontWeight: 500,
                margin: 0,
              }}
            >
              Build and launch your website in minutes
            </h2>
          </div>
          <button
            style={{
              background: 'linear-gradient(135deg, #4d96ff, #3080ff)',
              color: 'white',
              border: 'none',
              borderRadius: '13px',
              padding: '10px 28px',
              fontSize: '14px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Get Started
          </button>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '20px',
          }}
        >
          {steps.map((s, i) => (
            <div
              key={i}
              style={{
                background: 'linear-gradient(#f5f8ff -35%, #f9fbff 65%)',
                boxShadow: 'rgba(234,238,248,0.35) 0px 4px 4px 1px',
                borderRadius: '13px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '340px',
                  overflow: 'hidden',
                  background: '#e8f0ff',
                }}
              >
                <img
                  src={s.img}
                  alt={s.bold}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'top',
                  }}
                />
              </div>
              <div style={{ padding: '20px' }}>
                <p
                  style={{
                    margin: 0,
                    fontSize: '15px',
                    lineHeight: '1.6',
                    color: '#171717',
                  }}
                >
                  <strong style={{ fontWeight: 600 }}>{s.bold}</strong>
                  <span style={{ color: '#666' }}>{s.rest}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
