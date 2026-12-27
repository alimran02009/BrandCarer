import { ArrowUpRight, Menu, Palette, Clapperboard, Bot, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import Admin from './Admin';

const services = [
  { icon: Palette, name: 'BrandCarer Creative', line: 'Creative Content. Stronger Identity.', desc: 'Social media graphics, carousel posts, campaign creatives, and content planning.' },
  { icon: Clapperboard, name: 'BrandCarer Motion', line: 'Stories That Capture Attention.', desc: 'Short-form video editing, UGC-style ad concepts, and product storytelling.' },
  { icon: Bot, name: 'BrandCarer Intelligence', line: 'Smarter Conversations. Better Experiences.', desc: 'FAQ flows, inquiry handling, and thoughtful customer-support automation.' },
];

export default function App() {
  if (window.location.pathname === '/admin' || window.location.pathname === '/admin/') return <Admin />;
  const [menuOpen, setMenuOpen] = useState(false);
  const [status, setStatus] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('Sending…');
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Unable to send message.');
      e.currentTarget.reset();
      setStatus('Thank you. Your message has been received.');
    } catch (err) { setStatus(err instanceof Error ? err.message : 'Something went wrong.'); }
  }
  return <div>
    <header className="nav wrap">
      <a className="brand" href="#"><span className="brand-mark">B</span>Brand<span>Carer</span></a>
      <button className="menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation"><Menu /></button>
      <nav className={menuOpen ? 'open' : ''}><a href="#services">Services</a><a href="#about">About</a><a href="#work">Portfolio</a><a href="#contact" className="nav-cta">Let's Talk <ArrowUpRight size={16}/></a></nav>
    </header>
    <main>
      <section className="hero wrap">
        <div className="eyebrow"><span className="pulse"/> CREATIVE & AI-POWERED DIGITAL GROWTH STUDIO</div>
        <h1>We Care.<br/><span>You Grow.</span></h1>
        <p className="hero-copy">Your brand's digital growth partner. We combine creative content, engaging video, and intelligent automation to build stronger online experiences.</p>
        <div className="hero-actions"><a className="button primary" href="#contact">Start a project <ArrowUpRight size={17}/></a><a className="text-link" href="#services">Explore services</a></div>
        <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
      </section>
      <section className="section wrap" id="services">
        <div className="section-head"><div><div className="eyebrow">WHAT WE DO</div><h2>Creativity meets intelligence.</h2></div><p>Practical digital services designed to help your business show up, stand out, and connect.</p></div>
        <div className="service-grid">{services.map(s => <article className="service-card" key={s.name}><s.icon className="service-icon"/><h3>{s.name}</h3><strong>{s.line}</strong><p>{s.desc}</p><a href="#contact">Discuss this service <ArrowUpRight size={15}/></a></article>)}</div>
      </section>
      <section className="about-band" id="about"><div className="wrap about-inner"><div className="eyebrow">THE BRANDCARER APPROACH</div><h2>Thoughtful creative.<br/><span>Smarter growth.</span></h2><p>We help businesses build a clear digital identity with consistent creative work, compelling short-form content, and useful customer communication tools.</p><div className="checks"><span><CheckCircle2/> Clear communication</span><span><CheckCircle2/> Creative consistency</span><span><CheckCircle2/> Practical innovation</span></div></div></section>
      <section className="section wrap" id="work"><div className="section-head"><div><div className="eyebrow">SELECTED WORK</div><h2>Ideas made visible.</h2></div><p>Our portfolio will feature concept projects and approved client work.</p></div><div className="portfolio-placeholder"><span>PORTFOLIO COMING SOON</span><p>We are preparing our first creative showcases.</p></div></section>
      <section className="section wrap contact" id="contact"><div><div className="eyebrow">LET'S BUILD SOMETHING</div><h2>Have a project<br/><span>in mind?</span></h2><p>Tell us a little about your business and what you want to create.</p></div><form onSubmit={submit}><label>Your name<input name="name" required minLength={2} maxLength={80} placeholder="Full name"/></label><label>Email address<input name="email" type="email" required maxLength={160} placeholder="you@example.com"/></label><label>What do you need?<select name="service" required defaultValue=""><option value="" disabled>Select a service</option><option>Social media design</option><option>UGC & video ads</option><option>AI chatbot & automation</option><option>Multiple services</option></select></label><label>Project details<textarea name="message" required minLength={10} maxLength={3000} rows={4} placeholder="Tell us about your project…"/></label><button className="button primary" type="submit">Send inquiry <ArrowUpRight size={17}/></button><small aria-live="polite">{status}</small></form></section>
    </main>
    <footer><div className="wrap footer-inner"><a className="brand" href="#"><span className="brand-mark">B</span>Brand<span>Carer</span></a><p>We Care. You Grow.</p><small>© {new Date().getFullYear()} BrandCarer. All rights reserved.</small></div></footer>
  </div>;
}
