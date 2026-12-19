import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, PackageOpen } from 'lucide-react';
export function TypeBadge({ type, status }) {
  const theme = status === 'RESOLVED' ? 'bg-slate-100 text-slate-600' : type === 'FOUND' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800';
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.08em] ${theme}`}>{status === 'RESOLVED' ? 'Resolved' : type}</span>;
}
export function ItemCard({ item }) {
  const date = item.date ? new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Date not provided';
  return <article className="group overflow-hidden rounded-2xl border border-line bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lg"><Link to={`/items/${item._id}`} className="block"><div className="relative aspect-[4/3] overflow-hidden bg-slate-100">{item.imageUrl ? <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" /> : <div className="grid h-full place-items-center text-slate-400"><PackageOpen size={42} strokeWidth={1.4} /></div>}<span className="absolute left-3 top-3"><TypeBadge type={item.type} status={item.status} /></span></div><div className="p-4"><div className="mb-2 flex items-center justify-between gap-2"><span className="truncate text-xs font-medium text-muted">{item.category}</span><span className="flex shrink-0 items-center gap-1 text-[11px] text-muted"><CalendarDays size={13} />{date}</span></div><h3 className="truncate text-base font-bold text-ink group-hover:text-findit-700">{item.title}</h3><p className="mt-2 flex items-center gap-1.5 truncate text-xs text-muted"><MapPin size={14} className="shrink-0" />{[item.location?.area, item.location?.city].filter(Boolean).join(', ') || 'Location not specified'}</p></div></Link></article>;
}
export function ItemGrid({ items }) { return <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map((item) => <ItemCard key={item._id} item={item} />)}</div>; }
export function formatDate(date) { return date ? new Date(date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : '—'; }
