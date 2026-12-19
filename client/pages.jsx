import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  FilterX,
  HeartHandshake,
  ImagePlus,
  Inbox,
  MapPin,
  Pencil,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Button, EmptyState, Input, Loading, useToast } from './ui.jsx';
import { useAuth } from './auth.jsx';
import { errorMessage } from './api.js';
import { createItem, deleteItem, getItem, listItems, listMyItems, resolveItem, updateItem } from './items.js';
import { getItemClaims, getReceivedClaims, getSentClaims, submitClaim, updateClaim } from './claims.js';
import { formatDate, ItemGrid, TypeBadge } from './item-ui.jsx';

const categories = ['Electronics', 'Accessories', 'Documents', 'Bags', 'Clothing', 'Keys', 'Other'];
const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];

function getTodayLocalDate() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

export function Home() {
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    listItems({ limit: 4, sort: 'newest', status: 'OPEN' })
      .then((data) => setItems(data.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const goSearch = (event) => {
    event.preventDefault();
    navigate(`/browse?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute -right-24 -top-36 h-[30rem] w-[30rem] rounded-full border border-white/10" />
        <div className="absolute -right-4 -top-16 h-[22rem] w-[22rem] rounded-full border border-white/10" />
        <div className="page-shell relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-blue-100">
              <Sparkles size={14} />A little help goes a long way
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.65rem]">
              Lost Something?
              <br />
              <span className="text-blue-200">Let’s Help You Find It.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              Report lost belongings, share found items and reconnect people with the things that matter.
            </p>
            <form onSubmit={goSearch} className="mt-8 flex max-w-xl rounded-2xl bg-white p-1.5 shadow-xl">
              <Search className="my-auto ml-3 text-slate-400" size={20} />
              <input
                aria-label="Search items"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Try “wallet” or “blue backpack”"
                className="min-w-0 flex-1 border-0 bg-transparent px-3 py-3 text-sm text-ink outline-none placeholder:text-slate-400"
              />
              <button className="rounded-xl bg-ink px-4 py-3 text-sm font-bold text-white hover:bg-findit-700">
                Search
              </button>
            </form>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/browse"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-ink hover:bg-blue-50"
              >
                Browse items <ArrowRight size={16} />
              </Link>
              <Link
                to="/report/lost"
                className="rounded-xl border border-white/25 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Report a lost item
              </Link>
              <Link
                to="/report/found"
                className="rounded-xl border border-white/25 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Report a found item
              </Link>
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="relative mx-auto max-w-md rounded-[2rem] border border-white/15 bg-white/5 p-6 shadow-2xl backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[.16em] text-blue-200">Community care</p>
                  <p className="mt-1 text-lg font-bold">Small things. Big meaning.</p>
                </div>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10">
                  <HeartHandshake size={24} />
                </span>
              </div>
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-4 rounded-2xl bg-white p-4 text-ink">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-50 text-amber-700">
                    <Search size={20} />
                  </span>
                  <div>
                    <p className="text-sm font-bold">Share what went missing</p>
                    <p className="mt-1 text-xs text-muted">A few details help the right person spot it.</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 rounded-2xl bg-white p-4 text-ink">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                    <ShieldCheck size={20} />
                  </span>
                  <div>
                    <p className="text-sm font-bold">Connect privately</p>
                    <p className="mt-1 text-xs text-muted">Your contact details stay private.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell py-14 sm:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Quick actions</span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">How can FindIt help?</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-muted">
            A clear report can make all the difference. Choose what happened and we’ll guide you through.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Link
            to="/report/lost"
            className="group rounded-2xl border border-amber-200 bg-amber-50/70 p-6 transition hover:-translate-y-0.5 hover:shadow-card"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-amber-700 shadow-sm">
              <Search size={21} />
            </span>
            <h3 className="mt-5 text-lg font-bold">I lost something</h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted">
              Create a report with a few useful details so people nearby can help you find it.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-amber-800">
              Report a lost item <ArrowRight size={16} />
            </span>
          </Link>
          <Link
            to="/report/found"
            className="group rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 transition hover:-translate-y-0.5 hover:shadow-card"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm">
              <HeartHandshake size={21} />
            </span>
            <h3 className="mt-5 text-lg font-bold">I found something</h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted">
              Let the owner know their item has been found, without sharing private contact details.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-emerald-800">
              Report a found item <ArrowRight size={16} />
            </span>
          </Link>
        </div>
      </section>

      <section className="page-shell pb-14 sm:pb-16">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Fresh from the community</span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">Recently reported</h2>
          </div>
          <Link to="/browse" className="inline-flex items-center gap-1 text-sm font-bold text-findit-700 hover:underline">
            Browse all <ArrowRight size={16} />
          </Link>
        </div>
        {loading ? (
          <Loading label="Finding recent reports" />
        ) : items.length ? (
          <ItemGrid items={items} />
        ) : (
          <EmptyState
            title="No reports yet"
            description="When someone shares a lost or found item, you’ll see it here."
            action={
              <Link to="/report/found" className="text-sm font-bold text-findit-700">
                Be the first to help
              </Link>
            }
          />
        )}
      </section>

      <section className="page-shell pb-14 sm:pb-16">
        <div className="mb-6">
          <span className="eyebrow">Find your category</span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight">Popular categories</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Link
              key={category}
              to={`/browse?category=${encodeURIComponent(category)}`}
              className="rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold text-muted hover:border-findit-100 hover:bg-findit-50 hover:text-findit-700"
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      <section className="page-shell pb-20">
        <div className="rounded-3xl bg-white px-6 py-10 shadow-card sm:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <span className="eyebrow">Simple by design</span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">How FindIt works</h2>
            <p className="mt-3 text-sm text-muted">
              Three thoughtful steps can turn a lost moment into a happy reunion.
            </p>
          </div>
          <div className="mt-8 grid gap-7 sm:grid-cols-3">
            {[
              ['01', 'Post a report', 'Share the item, date and general area so your community can recognize it.'],
              ['02', 'Spot a possible match', 'Browse reports and send a private note if something looks familiar.'],
              ['03', 'Reconnect safely', 'The owner reviews possible matches and decides what happens next.'],
            ].map(([n, title, copy]) => (
              <div key={n} className="text-center">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-findit-50 text-xs font-extrabold text-findit-700">
                  {n}
                </span>
                <h3 className="mt-4 font-bold">{title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-muted">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function BrowseItems() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('search') || '');
  const [city, setCity] = useState(params.get('city') || '');
  const [area, setArea] = useState(params.get('area') || '');
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const queryString = params.toString();

  useEffect(() => {
    const parsed = new URLSearchParams(queryString);
    setSearch(parsed.get('search') || '');
    setCity(parsed.get('city') || '');
    setArea(parsed.get('area') || '');
  }, [queryString]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    listItems(Object.fromEntries(new URLSearchParams(queryString)))
      .then((data) => {
        if (active) {
          setItems(data.items);
          setPagination(data.pagination);
        }
      })
      .catch((err) => {
        if (active) setError(errorMessage(err, 'Could not load reports.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [queryString]);

  const update = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    next.delete('page');
    setParams(next);
  };

  const submit = (event) => {
    event.preventDefault();
    const next = new URLSearchParams(params);
    for (const [key, value] of [
      ['search', search],
      ['city', city],
      ['area', area],
    ]) {
      if (value.trim()) next.set(key, value.trim());
      else next.delete(key);
    }
    next.delete('page');
    setParams(next);
  };

  const clear = () => {
    setSearch('');
    setCity('');
    setArea('');
    setParams({});
  };

  const page = Number(params.get('page') || 1);

  return (
    <div className="page-shell py-10 sm:py-14">
      <div className="mb-8">
        <span className="eyebrow">Community reports</span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Browse lost & found</h1>
        <p className="mt-2 text-sm text-muted">Search reports and narrow by type, place or category.</p>
      </div>

      <form onSubmit={submit} className="panel mb-7 grid gap-3 p-4 md:grid-cols-6 md:items-end">
        <div className="md:col-span-2">
          <Input
            label="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Title or description"
          />
        </div>
        <label className="block space-y-1.5">
          <span className="text-sm font-semibold">Type</span>
          <select className="field" value={params.get('type') || ''} onChange={(e) => update('type', e.target.value)}>
            <option value="">All reports</option>
            <option value="LOST">Lost</option>
            <option value="FOUND">Found</option>
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-semibold">Category</span>
          <select
            className="field"
            value={params.get('category') || ''}
            onChange={(e) => update('category', e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Any city" />
        <div className="flex gap-2">
          <Button type="submit" className="flex-1">
            <Search size={16} />
            Search
          </Button>
          <Button type="button" variant="secondary" aria-label="Clear filters" onClick={clear}>
            <FilterX size={16} />
          </Button>
        </div>
        <Input
          label="Area"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder="Neighborhood or place"
        />
        <label className="block space-y-1.5">
          <span className="text-sm font-semibold">Status</span>
          <select
            className="field"
            value={params.get('status') || ''}
            onChange={(e) => update('status', e.target.value)}
          >
            <option value="">Open & resolved</option>
            <option value="OPEN">Open</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-semibold">Sort</span>
          <select
            className="field"
            value={params.get('sort') || 'newest'}
            onChange={(e) => update('sort', e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
        <p className="pb-3 text-xs text-muted md:col-span-2 md:text-right">Filters are saved in the page URL.</p>
      </form>

      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted">
          {pagination ? `${pagination.total} ${pagination.total === 1 ? 'report' : 'reports'}` : 'Reports'}
        </p>
        {params.size > 0 && (
          <button onClick={clear} className="text-xs font-bold text-findit-700 hover:underline">
            Clear all filters
          </button>
        )}
      </div>

      {error ? (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : loading ? (
        <Loading label="Loading reports" />
      ) : items.length ? (
        <>
          <ItemGrid items={items} />
          {pagination?.pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <Button variant="secondary" disabled={page <= 1} onClick={() => update('page', String(page - 1))}>
                Previous
              </Button>
              <span className="text-sm text-muted">
                Page {page} of {pagination.pages}
              </span>
              <Button
                variant="secondary"
                disabled={page >= pagination.pages}
                onClick={() => update('page', String(page + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title="No reports match those filters"
          description="Try a broader search or clear some filters to see more community reports."
          action={
            <Button variant="secondary" onClick={clear}>
              Clear filters
            </Button>
          }
        />
      )}
    </div>
  );
}

function ClaimForm({ itemId, onSubmitted }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();
  const [message, setMessage] = useState('');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async (event) => {
    event.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/items/${itemId}` } } });
      return;
    }
    setBusy(true);
    try {
      const created = await submitClaim(itemId, { message, additionalDetails });
      notify('Possible match sent privately to the listing owner.');
      setMessage('');
      setAdditionalDetails('');
      if (onSubmitted) onSubmitted(created);
    } catch (err) {
      notify(errorMessage(err, 'Could not send your possible match.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={send} className="space-y-4">
      <p className="text-sm leading-6 text-muted">
        Explain why you think this may be a match. Your note is private and only visible to the listing owner.
      </p>
      <Input
        as="textarea"
        label="Your message"
        rows={4}
        minLength={10}
        maxLength={1000}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Share details that help the owner confirm the match…"
        required
      />
      <Input
        as="textarea"
        label="Additional identifying details"
        rows={2}
        maxLength={500}
        value={additionalDetails}
        onChange={(e) => setAdditionalDetails(e.target.value)}
        placeholder="A private detail only the true owner would know"
      />
      <Button loading={busy} className="w-full">
        Send possible match
      </Button>
    </form>
  );
}

export function ItemDetails() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [claimsOpen, setClaimsOpen] = useState(false);
  const [claims, setClaims] = useState([]);
  const [claimBusy, setClaimBusy] = useState(false);
  const [myClaim, setMyClaim] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    getItem(id)
      .then(setItem)
      .catch((err) => setError(errorMessage(err, 'Could not load this report.')))
      .finally(() => setLoading(false));
  }, [id]);

  const isOwner = item && user && String(item.createdBy?._id || item.createdBy) === String(user.id || user._id);

  useEffect(() => {
    if (!user || !item || isOwner) {
      setMyClaim(null);
      return;
    }
    getSentClaims()
      .then((sentClaims) => {
        const match = sentClaims.find((claim) => String(claim.item?._id || claim.item) === String(id));
        setMyClaim(match || null);
      })
      .catch(() => {});
  }, [id, user, item, isOwner]);

  useEffect(() => {
    if (!claimsOpen) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setClaimsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [claimsOpen]);

  const openClaims = async () => {
    setClaimsOpen(true);
    setClaimBusy(true);
    try {
      setClaims(await getItemClaims(id));
    } catch (err) {
      notify(errorMessage(err, 'Could not load possible matches.'), 'error');
    } finally {
      setClaimBusy(false);
    }
  };

  const decide = async (claimId, status) => {
    try {
      await updateClaim(claimId, status);
      notify(`Possible match ${status.toLowerCase()}.`);
      await openClaims();
    } catch (err) {
      notify(errorMessage(err, 'Could not update possible match.'), 'error');
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete this report? This also removes its possible matches.')) return;
    try {
      await deleteItem(id);
      notify('Report deleted.');
      navigate('/dashboard');
    } catch (err) {
      notify(errorMessage(err, 'Could not delete report.'), 'error');
    }
  };

  const resolve = async () => {
    try {
      setItem(await resolveItem(id));
      notify('Marked as resolved.');
    } catch (err) {
      notify(errorMessage(err, 'Could not resolve report.'), 'error');
    }
  };

  if (loading || authLoading) {
    return (
      <div className="page-shell">
        <Loading label="Loading report" fullPage />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="page-shell py-16">
        <EmptyState
          title="We couldn’t find this report"
          description={error || 'This listing may have been removed.'}
          action={
            <Link to="/browse" className="font-bold text-findit-700">
              Browse reports
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="page-shell py-9 sm:py-12">
      <Link to="/browse" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft size={16} />
        Back to reports
      </Link>

      <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_.9fr]">
        <div className="overflow-hidden rounded-3xl border border-line bg-white">
          <div className="relative aspect-[4/3] bg-slate-100">
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center text-slate-400">
                <ImagePlus size={54} strokeWidth={1.3} />
              </div>
            )}
            <span className="absolute left-5 top-5">
              <TypeBadge type={item.type} status={item.status} />
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-muted">
            <span>{item.category}</span>
            <span>·</span>
            <span>Reported {formatDate(item.createdAt)}</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight">{item.title}</h1>
          <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted">
            <span className="inline-flex items-center gap-2">
              <MapPin size={16} />
              {[item.location?.area, item.location?.city].filter(Boolean).join(', ')}
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock3 size={16} />
              {item.type === 'LOST' ? 'Lost' : 'Found'} {formatDate(item.date)}
            </span>
          </div>

          <div className="mt-6 border-t border-line pt-5">
            <h2 className="font-bold">About this item</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-muted">{item.description}</p>
            {item.additionalDetails && (
              <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm leading-6 text-muted">
                <span className="font-semibold text-ink">Additional detail: </span>
                {item.additionalDetails}
              </p>
            )}
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-xl bg-findit-50 p-4">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white font-bold text-findit-700">
              {item.createdBy?.name?.[0]?.toUpperCase() || 'F'}
            </span>
            <div>
              <p className="text-xs text-muted">Reported by</p>
              <p className="text-sm font-semibold">{item.createdBy?.name || 'FindIt community member'}</p>
            </div>
            <ShieldCheck className="ml-auto text-findit-700" size={19} />
          </div>

          {isOwner ? (
            <div className="mt-6 space-y-3">
              <div className={`grid gap-3 ${item.status === 'OPEN' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {item.status === 'OPEN' && (
                  <Link to={`/items/${id}/edit`}>
                    <Button variant="secondary" className="w-full">
                      Edit report
                    </Button>
                  </Link>
                )}
                <Button variant="secondary" onClick={openClaims}>
                  View possible matches
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="danger" onClick={remove}>
                  <Trash2 size={15} />
                  Delete
                </Button>
                <Button variant="soft" disabled={item.status === 'RESOLVED'} onClick={resolve}>
                  {item.status === 'RESOLVED' ? 'Resolved' : 'Mark resolved'}
                </Button>
              </div>
            </div>
          ) : myClaim ? (
            <div className="panel mt-6 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">Your possible match</h2>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                    myClaim.status === 'PENDING'
                      ? 'bg-amber-50 text-amber-800'
                      : myClaim.status === 'ACCEPTED'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {myClaim.status}
                </span>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted">{myClaim.message}</p>
              {myClaim.additionalDetails && (
                <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-muted">
                  Additional detail: {myClaim.additionalDetails}
                </p>
              )}
              <Link to="/dashboard" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-findit-700 hover:underline">
                View in dashboard <ArrowRight size={15} />
              </Link>
            </div>
          ) : item.status === 'OPEN' ? (
            <div className="panel mt-6 p-5">
              <h2 className="text-lg font-bold">Think this is a match?</h2>
              <div className="mt-4">
                <ClaimForm itemId={id} onSubmitted={setMyClaim} />
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-xl bg-slate-100 p-4 text-sm font-medium text-slate-600">
              This report is resolved and is no longer accepting possible matches.
            </div>
          )}
        </div>
      </div>

      {claimsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setClaimsOpen(false);
          }}
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="eyebrow">Private to you</span>
                <h2 className="mt-1 text-xl font-bold">Possible matches</h2>
              </div>
              <button
                onClick={() => setClaimsOpen(false)}
                className="rounded-lg px-3 py-1 text-muted hover:bg-slate-100"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            {claimBusy ? (
              <Loading />
            ) : claims.length ? (
              <div className="mt-5 space-y-3">
                {claims.map((claim) => (
                  <article key={claim._id} className="rounded-xl border border-line p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">{claim.claimant?.name || 'Community member'}</h3>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-600">
                        {claim.status}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">{claim.message}</p>
                    {claim.additionalDetails && (
                      <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-muted">
                        Private detail: {claim.additionalDetails}
                      </p>
                    )}
                    {claim.status === 'PENDING' && (
                      <div className="mt-4 flex gap-2">
                        <Button size="sm" onClick={() => decide(claim._id, 'ACCEPTED')}>
                          Accept
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => decide(claim._id, 'DECLINED')}>
                          Decline
                        </Button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="py-10">
                <EmptyState
                  title="No possible matches yet"
                  description="Private notes from possible matches will appear here."
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function ReportItem() {
  const { type, id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const isEdit = Boolean(id);
  const today = getTodayLocalDate();

  const [mode, setMode] = useState(type?.toUpperCase() === 'FOUND' ? 'FOUND' : 'LOST');
  const [form, setForm] = useState({
    title: '',
    category: '',
    description: '',
    city: '',
    area: '',
    date: today,
    additionalDetails: '',
  });
  const [itemStatus, setItemStatus] = useState('OPEN');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getItem(id)
      .then((item) => {
        setMode(item.type);
        setItemStatus(item.status || 'OPEN');
        setForm({
          title: item.title || '',
          category: item.category || '',
          description: item.description || '',
          city: item.location?.city || '',
          area: item.location?.area || '',
          date: item.date ? new Date(item.date).toISOString().slice(0, 10) : today,
          additionalDetails: item.additionalDetails || '',
        });
        setExistingImageUrl(item.imageUrl || '');
        setPreview(item.imageUrl || '');
      })
      .catch((err) => setError(errorMessage(err, 'Could not load this listing.')))
      .finally(() => setLoading(false));
  }, [id, today]);

  useEffect(() => {
    return () => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const chooseImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!imageTypes.includes(file.type)) {
      setError('Choose a JPEG, PNG or WebP image.');
      event.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      event.target.value = '';
      return;
    }
    setError('');
    setImage(file);
    setRemoveExistingImage(false);
    setPreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImage(null);
    if (isEdit && !removeExistingImage && existingImageUrl) {
      setPreview(existingImageUrl);
    } else {
      setPreview('');
    }
    const input = document.getElementById('item-image');
    if (input) input.value = '';
  };

  const removeSavedImage = () => {
    setImage(null);
    setPreview('');
    setRemoveExistingImage(true);
    const input = document.getElementById('item-image');
    if (input) input.value = '';
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!isEdit && !image) {
      setError('Add a photo of the item before publishing.');
      return;
    }
    setBusy(true);
    const payload = new FormData();
    payload.append('title', form.title);
    payload.append('type', mode);
    payload.append('category', form.category);
    payload.append('description', form.description);
    payload.append('location', JSON.stringify({ city: form.city, area: form.area }));
    payload.append('date', form.date);
    payload.append('additionalDetails', form.additionalDetails);
    if (image) payload.append('image', image);
    else if (isEdit && removeExistingImage) payload.append('removeImage', 'true');

    try {
      const item = isEdit ? await updateItem(id, payload) : await createItem(payload);
      notify(isEdit ? 'Your report has been updated.' : 'Your report is live.');
      navigate(`/items/${item._id}`, { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Could not save this report.'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="page-shell">
        <Loading label="Loading listing" fullPage />
      </div>
    );
  }

  if (isEdit && itemStatus === 'RESOLVED') {
    return (
      <div className="page-shell max-w-2xl py-16">
        <EmptyState
          title="Resolved reports cannot be edited"
          description="This listing has already been marked as resolved."
          action={
            <Link to={`/items/${id}`} className="font-bold text-findit-700">
              Back to listing
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="page-shell max-w-4xl py-9 sm:py-12">
      <Link
        to={isEdit ? `/items/${id}` : '/'}
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft size={16} />
        {isEdit ? 'Back to listing' : 'Back home'}
      </Link>
      <div className="mb-7">
        <span className="eyebrow">{isEdit ? 'Update your report' : 'Help your community'}</span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          {isEdit ? 'Edit listing' : mode === 'LOST' ? 'Report a lost item' : 'Report a found item'}
        </h1>
        <p className="mt-2 text-sm text-muted">Add a few helpful details so the right person can recognize it.</p>
      </div>

      <form onSubmit={submit} className="panel grid gap-7 p-5 sm:p-8 lg:grid-cols-[1fr_.85fr]">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Listing type"
              as="select"
              value={mode}
              disabled={isEdit}
              onChange={(e) => setMode(e.target.value)}
            >
              <option value="LOST">Lost</option>
              <option value="FOUND">Found</option>
            </Input>
            <Input label="Category" as="select" name="category" value={form.category} onChange={change} required>
              <option value="">Choose a category</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Input>
          </div>

          <Input
            label="Item title"
            name="title"
            minLength={2}
            maxLength={100}
            value={form.title}
            onChange={change}
            placeholder="e.g. Blue canvas backpack"
            required
          />
          <Input
            label="Description"
            as="textarea"
            name="description"
            rows={5}
            minLength={10}
            maxLength={2000}
            value={form.description}
            onChange={change}
            placeholder="Describe the item and any visible details…"
            hint={`${form.description.length}/2000 characters`}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="City" name="city" maxLength={100} value={form.city} onChange={change} placeholder="City" required />
            <Input
              label="Area or location"
              name="area"
              maxLength={150}
              value={form.area}
              onChange={change}
              placeholder="Campus, street, or neighborhood"
              required
            />
          </div>
          <Input
            label={mode === 'LOST' ? 'Date lost' : 'Date found'}
            name="date"
            type="date"
            max={today}
            value={form.date}
            onChange={change}
            required
          />
          <Input
            label="Additional identifying information"
            as="textarea"
            name="additionalDetails"
            rows={3}
            maxLength={500}
            value={form.additionalDetails}
            onChange={change}
            placeholder="A helpful detail (avoid private numbers)"
            hint={`${form.additionalDetails.length}/500 characters`}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold">
            Item photo{!isEdit && <span className="ml-1 text-rose-600">*</span>}
          </label>
          <p className="mt-1 text-xs leading-5 text-muted">JPEG, PNG or WebP · up to 5 MB</p>
          <div className="mt-3 overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50">
            {preview ? (
              <div className="relative aspect-[4/3]">
                <img src={preview} alt="Preview of the item" className="h-full w-full object-cover" />
                {image && (
                  <button
                    type="button"
                    onClick={clearImage}
                    aria-label="Remove selected image"
                    className="absolute right-3 top-3 rounded-lg bg-white/95 px-3 py-2 text-xs font-bold text-rose-700 shadow"
                  >
                    Remove selected
                  </button>
                )}
              </div>
            ) : (
              <label
                htmlFor="item-image"
                className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center px-5 text-center text-muted hover:bg-findit-50"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-findit-700 shadow-sm">
                  <ImagePlus size={22} />
                </span>
                <span className="mt-3 text-sm font-semibold text-ink">Choose an item photo</span>
                <span className="mt-1 text-xs">Clear images help people recognize it</span>
              </label>
            )}
          </div>
          <input
            id="item-image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={chooseImage}
          />
          {preview && (
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <label
                htmlFor="item-image"
                className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-findit-700"
              >
                <ImagePlus size={16} />
                Replace photo
              </label>
              {isEdit && !image && (
                <button
                  type="button"
                  onClick={removeSavedImage}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:underline"
                >
                  <Trash2 size={15} />
                  Remove photo
                </button>
              )}
            </div>
          )}
          {mode === 'LOST' && (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-bold text-amber-900">Protect your privacy</p>
              <p className="mt-1 text-xs leading-5 text-amber-900/80">
                Avoid publishing complete document numbers, passwords, home addresses or other sensitive details.
              </p>
            </div>
          )}
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 lg:col-span-2">
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end lg:col-span-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(isEdit ? `/items/${id}` : '/')}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button loading={busy} className="sm:min-w-48">
            {isEdit ? 'Save changes' : 'Publish report'}
          </Button>
        </div>
      </form>
    </div>
  );
}

export function Dashboard() {
  const { user } = useAuth();
  const notify = useToast();
  const [tab, setTab] = useState('listings');
  const [receivedFilter, setReceivedFilter] = useState('ALL');
  const [items, setItems] = useState([]);
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [myItems, incoming, outgoing] = await Promise.all([listMyItems(), getReceivedClaims(), getSentClaims()]);
      setItems(myItems);
      setReceived(incoming);
      setSent(outgoing);
    } catch (err) {
      setError(errorMessage(err, 'Could not load your dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (itemId) => {
    if (!window.confirm('Delete this report and its possible matches?')) return;
    setBusyId(itemId);
    try {
      await deleteItem(itemId);
      setItems((current) => current.filter((item) => item._id !== itemId));
      setReceived((current) => current.filter((claim) => String(claim.item?._id || claim.item) !== String(itemId)));
      notify('Report deleted.');
    } catch (err) {
      notify(errorMessage(err, 'Could not delete report.'), 'error');
    } finally {
      setBusyId('');
    }
  };

  const resolve = async (itemId) => {
    setBusyId(itemId);
    try {
      const updated = await resolveItem(itemId);
      setItems((current) => current.map((item) => (item._id === itemId ? updated : item)));
      setReceived((current) =>
        current.map((claim) =>
          String(claim.item?._id || claim.item) === String(itemId) && claim.status === 'PENDING'
            ? { ...claim, status: 'DECLINED' }
            : claim,
        ),
      );
      notify('Report marked as resolved.');
    } catch (err) {
      notify(errorMessage(err, 'Could not resolve report.'), 'error');
    } finally {
      setBusyId('');
    }
  };

  const reviewClaim = async (claimId, status) => {
    setBusyId(claimId);
    try {
      const updated = await updateClaim(claimId, status);
      setReceived((current) =>
        current.map((claim) => (claim._id === claimId ? { ...claim, status: updated.status } : claim)),
      );
      setSent((current) =>
        current.map((claim) => (claim._id === claimId ? { ...claim, status: updated.status } : claim)),
      );
      notify(`Possible match ${status.toLowerCase()}.`);
    } catch (err) {
      notify(errorMessage(err, 'Could not update possible match.'), 'error');
    } finally {
      setBusyId('');
    }
  };

  const stats = [
    { label: 'Total reports', value: items.length, tone: 'bg-findit-50 text-findit-700' },
    { label: 'Lost items', value: items.filter((item) => item.type === 'LOST').length, tone: 'bg-amber-50 text-amber-800' },
    {
      label: 'Found items',
      value: items.filter((item) => item.type === 'FOUND').length,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    { label: 'Resolved', value: items.filter((item) => item.status === 'RESOLVED').length, tone: 'bg-slate-100 text-slate-600' },
  ];

  const pendingReceivedCount = received.filter((claim) => claim.status === 'PENDING').length;
  const visibleReceived = receivedFilter === 'PENDING' ? received.filter((claim) => claim.status === 'PENDING') : received;

  const statusBadge = (status) => (
    <span
      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
        status === 'PENDING'
          ? 'bg-amber-50 text-amber-800'
          : status === 'ACCEPTED'
            ? 'bg-emerald-50 text-emerald-700'
            : 'bg-slate-100 text-slate-600'
      }`}
    >
      {status}
    </span>
  );

  return (
    <div className="page-shell py-9 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Your FindIt space</span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Welcome, {user?.name?.split(' ')[0]}</h1>
          <p className="mt-2 text-sm text-muted">Keep track of your reports and private possible matches.</p>
        </div>
        <Link
          to="/report/lost"
          className="rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white hover:bg-findit-700"
        >
          Create a report
        </Link>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
          <button className="ml-3 font-bold underline" onClick={load}>
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <Loading label="Loading your dashboard" />
      ) : (
        <>
          <section className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="panel p-4 sm:p-5">
                <span className={`grid h-10 w-10 place-items-center rounded-xl ${stat.tone}`}>
                  <Inbox size={18} />
                </span>
                <p className="mt-4 text-2xl font-extrabold">{stat.value}</p>
                <p className="mt-1 text-xs font-medium text-muted">{stat.label}</p>
              </div>
            ))}
          </section>

          <div className="mt-9 border-b border-line">
            <div className="flex gap-2 overflow-x-auto">
              {[
                ['listings', 'My listings', items.length],
                ['received', 'Claims received', received.length, pendingReceivedCount],
                ['sent', 'Claims submitted', sent.length],
              ].map(([key, label, count, pendingCount]) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold transition ${
                    tab === key ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {label}
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px]">{count}</span>
                  {pendingCount > 0 && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] text-amber-800">
                      {pendingCount} pending
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {tab === 'listings' && (
            <section className="mt-6">
              {items.length ? (
                <div className="space-y-4">
                  {items.map((item) => (
                    <article key={item._id} className="panel grid gap-4 p-4 sm:grid-cols-[140px_1fr] sm:p-5">
                      <Link
                        to={`/items/${item._id}`}
                        className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 sm:aspect-auto"
                      >
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                        ) : (
                          <span className="grid h-full min-h-24 place-items-center text-slate-400">
                            <ImagePlus size={28} />
                          </span>
                        )}
                      </Link>
                      <div className="flex flex-col justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <TypeBadge type={item.type} status={item.status} />
                            <span className="text-xs text-muted">{item.category}</span>
                          </div>
                          <Link
                            to={`/items/${item._id}`}
                            className="mt-2 inline-block text-lg font-bold hover:text-findit-700"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-1 text-sm text-muted">
                            {[item.location?.area, item.location?.city].filter(Boolean).join(', ')} · Reported{' '}
                            {formatDate(item.createdAt)}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {item.status === 'OPEN' && (
                            <Link
                              to={`/items/${item._id}/edit`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold hover:bg-slate-50"
                            >
                              <Pencil size={14} />
                              Edit
                            </Link>
                          )}
                          <Button
                            size="sm"
                            variant="danger"
                            loading={busyId === item._id}
                            onClick={() => remove(item._id)}
                          >
                            <Trash2 size={14} />
                            Delete
                          </Button>
                          {item.status === 'OPEN' && (
                            <Button
                              size="sm"
                              variant="soft"
                              loading={busyId === item._id}
                              onClick={() => resolve(item._id)}
                            >
                              Mark resolved
                            </Button>
                          )}
                          <Link
                            to={`/items/${item._id}`}
                            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-findit-700 hover:bg-findit-50"
                          >
                            Details <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No reports yet"
                  description="When you report a lost or found item, it will show up here."
                  action={
                    <Link to="/report/lost" className="text-sm font-bold text-findit-700">
                      Create your first report
                    </Link>
                  }
                />
              )}
            </section>
          )}

          {tab === 'received' && (
            <section className="mt-6">
              {received.length > 0 && (
                <div className="mb-4 flex items-center gap-2">
                  {[
                    ['ALL', `All (${received.length})`],
                    ['PENDING', `Pending (${pendingReceivedCount})`],
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setReceivedFilter(value)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        receivedFilter === value
                          ? 'bg-ink text-white'
                          : 'border border-line bg-white text-muted hover:text-ink'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              {visibleReceived.length ? (
                <div className="space-y-4">
                  {visibleReceived.map((claim) => (
                    <article key={claim._id} className="panel p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <Link to={`/items/${claim.item?._id}`} className="font-bold hover:text-findit-700">
                            {claim.item?.title || 'Listing'}
                          </Link>
                          <p className="mt-1 text-xs text-muted">
                            Possible match from {claim.claimant?.name || 'a community member'} ·{' '}
                            {formatDate(claim.createdAt)}
                          </p>
                        </div>
                        {statusBadge(claim.status)}
                      </div>
                      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-muted">{claim.message}</p>
                      {claim.additionalDetails && (
                        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-muted">
                          Additional detail: {claim.additionalDetails}
                        </p>
                      )}
                      {claim.status === 'PENDING' && (
                        <div className="mt-4 flex gap-2">
                          <Button
                            size="sm"
                            loading={busyId === claim._id}
                            onClick={() => reviewClaim(claim._id, 'ACCEPTED')}
                          >
                            <Check size={14} />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            loading={busyId === claim._id}
                            onClick={() => reviewClaim(claim._id, 'DECLINED')}
                          >
                            <X size={14} />
                            Decline
                          </Button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title={receivedFilter === 'PENDING' ? 'No pending claims' : 'No claims received'}
                  description={
                    receivedFilter === 'PENDING'
                      ? 'All received possible matches have already been reviewed.'
                      : 'Possible matches sent to your listings will appear here.'
                  }
                />
              )}
            </section>
          )}

          {tab === 'sent' && (
            <section className="mt-6">
              {sent.length ? (
                <div className="space-y-4">
                  {sent.map((claim) => (
                    <article key={claim._id} className="panel p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <Link
                            to={claim.item?._id ? `/items/${claim.item._id}` : '/browse'}
                            className="font-bold hover:text-findit-700"
                          >
                            {claim.item?.title || 'Listing'}
                          </Link>
                          <p className="mt-1 text-xs text-muted">
                            Sent {formatDate(claim.createdAt)}
                            {claim.item?.location?.city ? ` · ${claim.item.location.city}` : ''}
                          </p>
                        </div>
                        {statusBadge(claim.status)}
                      </div>
                      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-muted">{claim.message}</p>
                      {claim.additionalDetails && (
                        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-muted">
                          Additional detail: {claim.additionalDetails}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No possible matches sent"
                  description="When you message a listing owner about a possible match, you can follow its status here."
                  action={
                    <Link to="/browse" className="text-sm font-bold text-findit-700">
                      Browse reports
                    </Link>
                  }
                />
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}

export function NotFound() {
  return (
    <div className="page-shell flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="eyebrow">404 · Page not found</span>
      <h1 className="mt-3 text-3xl font-extrabold">Looks like this page wandered off.</h1>
      <p className="mt-3 text-muted">Let’s help you find your way back.</p>
      <Link className="mt-6" to="/">
        <Button>Back to home</Button>
      </Link>
    </div>
  );
}
