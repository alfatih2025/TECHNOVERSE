export function SectionPage({ title, eyebrow, description }: { title: string; eyebrow: string; description: string }) {
  return <section className="section-page"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p><div className="section-note"><span className="note-icon">↗</span><div><strong>Fondasi TECHNOVERSE</strong><span>Halaman ini sudah terhubung ke navigasi. Fitur dan materi akan dibangun bertahap.</span></div></div></section>;
}
