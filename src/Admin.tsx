import { useEffect, useState } from 'react';

type Lead = { id:number; name:string; email:string; service:string; message:string; status:string; created_at:string };
type Stats = { total:number; new:number; contacted:number; converted:number };

export default function Admin() {
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [authenticated,setAuthenticated] = useState(false);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [leads,setLeads] = useState<Lead[]>([]);
  const [stats,setStats] = useState<Stats>({total:0,new:0,contacted:0,converted:0});

  async function load() {
    const me = await fetch('/api/admin/me');
    if (!me.ok) { setAuthenticated(false); setLoading(false); return; }
    setAuthenticated(true);
    const [overview, inquiries] = await Promise.all([fetch('/api/admin/overview'),fetch('/api/admin/leads')]);
    if (overview.ok) setStats(await overview.json());
    if (inquiries.ok) setLeads((await inquiries.json()).leads || []);
    setLoading(false);
  }
  useEffect(() => { void load(); }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const response = await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed.');
      setPassword(''); await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Login failed.'); setLoading(false); }
  }
  async function updateStatus(id:number,status:string) {
    const response = await fetch('/api/admin/leads',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,status})});
    if (!response.ok) { const data = await response.json(); setError(data.error || 'Could not update inquiry.'); return; }
    await load();
  }
  async function logout() {
    await fetch('/api/admin/logout',{method:'POST'});
    setAuthenticated(false); setLeads([]); setStats({total:0,new:0,contacted:0,converted:0});
  }

  if (loading) return <main className="admin-shell"><p>Loading secure dashboard…</p></main>;
  if (!authenticated) return <main className="admin-shell"><form className="admin-login" onSubmit={login}>
    <a className="brand" href="/"><span className="brand-mark">B</span>Brand<span>Carer</span></a>
    <div className="eyebrow">OWNER ACCESS</div><h1>Admin sign in</h1><p>Sign in to manage your website inquiries.</p>
    <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username"/></label>
    <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/></label>
    {error && <div className="admin-error">{error}</div>}
    <button className="button primary" type="submit">Sign in securely</button><a className="admin-back" href="/">← Back to website</a>
  </form></main>;

  return <main className="admin-shell"><div className="admin-top"><a className="brand" href="/"><span className="brand-mark">B</span>Brand<span>Carer</span></a><div><span className="admin-owner">Owner dashboard</span><button className="admin-logout" onClick={logout}>Log out</button></div></div>
    <section className="admin-content"><div className="eyebrow">CONTROL CENTER</div><h1>Overview</h1><p className="admin-sub">Manage incoming project inquiries.</p>
      <div className="admin-stats">{[['Total inquiries',stats.total],['New',stats.new],['Contacted',stats.contacted],['Converted',stats.converted]].map(([label,value])=><article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>
      <div className="admin-list-head"><h2>Recent inquiries</h2><button onClick={()=>void load()}>Refresh</button></div>
      {error && <div className="admin-error">{error}</div>}
      {leads.length===0 ? <div className="admin-empty">No inquiries yet. New website submissions will appear here.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Client</th><th>Service</th><th>Message</th><th>Date</th><th>Status</th></tr></thead><tbody>{leads.map(lead=><tr key={lead.id}><td><b>{lead.name}</b><small>{lead.email}</small></td><td>{lead.service}</td><td className="admin-message">{lead.message}</td><td>{new Date(lead.created_at).toLocaleString()}</td><td><select value={lead.status} onChange={e=>void updateStatus(lead.id,e.target.value)}>{['new','contacted','qualified','converted','archived'].map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>}
    </section>
  </main>;
}
