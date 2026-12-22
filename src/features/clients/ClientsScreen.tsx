'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Loader2, Plus, Search, Trash2, UserPlus, Users } from 'lucide-react';
import type { Client } from '@/types/document';
import { clientSchema } from '@/types/schemas';
import { INDIAN_STATES } from '@/lib/labels';
import { createId } from '@/lib/ids';
import { cn } from '@/lib/cn';
import { useApp } from '@/features/app/AppProvider';
import { AppShell } from '@/components/app/AppShell';

const EMPTY_FORM = {
  name: '',
  contact: '',
  email: '',
  phone: '',
  address: '',
  gstin: '',
  state: '',
};

type FormState = typeof EMPTY_FORM;

export function ClientsScreen() {
  const { ready, clients, saveClientRecord, removeClientRecord, toast } = useApp();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return clients;
    return clients.filter((client) =>
      [client.name, client.contact, client.email, client.phone, client.state].join(' ').toLowerCase().includes(needle),
    );
  }, [clients, query]);

  const selected = selectedId ? clients.find((client) => client.id === selectedId) ?? null : null;

  useEffect(() => {
    if (creating) return;
    if (selected) {
      setForm({
        name: selected.name,
        contact: selected.contact,
        email: selected.email,
        phone: selected.phone,
        address: selected.address,
        gstin: selected.gstin,
        state: selected.state,
      });
    }
  }, [selected, creating]);

  const startNew = () => {
    setSelectedId(null);
    setCreating(true);
    setForm(EMPTY_FORM);
    setErrors({});
  };

  const selectClient = (client: Client) => {
    setCreating(false);
    setSelectedId(client.id);
    setErrors({});
  };

  const setField = (field: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const now = new Date().toISOString();
    const candidate: Client = {
      id: selected?.id ?? createId('client'),
      name: form.name.trim(),
      contact: form.contact.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      gstin: form.gstin.trim().toUpperCase(),
      state: form.state,
      createdAt: selected?.createdAt ?? now,
      updatedAt: now,
    };
    const parsed = clientSchema.safeParse(candidate);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      if (!candidate.name) nextErrors.name = 'Add a client name.';
      setErrors(nextErrors);
      setSaving(false);
      return;
    }
    saveClientRecord(parsed.data);
    setCreating(false);
    setSelectedId(parsed.data.id);
    setErrors({});
    setSaving(false);
    toast('Client saved.', { tone: 'success' });
  };

  const onDelete = () => {
    if (!selected) return;
    const removed = selected;
    removeClientRecord(removed.id);
    setSelectedId(null);
    setForm(EMPTY_FORM);
    toast(`Client ${removed.name || 'without a name'} deleted.`, {
      actionLabel: 'Undo',
      onAction: () => saveClientRecord(removed),
    });
  };

  const showForm = creating || selected !== null;

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-[1240px] flex-1 px-3 py-5 sm:px-6 sm:py-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-bold leading-tight tracking-[-0.02em]">Clients</h1>
            <p className="mt-1 text-sm text-ink-muted">Save repeat clients once. Pick them on any invoice.</p>
          </div>
          <button type="button" className="btn-primary" onClick={startNew}>
            <UserPlus size={16} strokeWidth={1.5} aria-hidden />
            Add client
          </button>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
          <section className="flex min-w-0 flex-col rounded-panel border border-hairline bg-panel" aria-label="Saved clients">
            <div className="border-b border-hairline p-3">
              <div className="relative">
                <Search size={16} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden />
                <label className="sr-only" htmlFor="client-search">
                  Search clients
                </label>
                <input
                  id="client-search"
                  type="search"
                  className="input pl-9"
                  placeholder="Search clients"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
            </div>
            {!ready ? (
              <div className="flex items-center justify-center p-8 text-sm text-ink-muted">
                <Loader2 size={16} strokeWidth={1.5} className="if-spin mr-2" aria-hidden />
                Loading clients…
              </div>
            ) : clients.length === 0 ? (
              <div className="p-6 text-center">
                <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-panel border border-hairline bg-panel-muted text-ultramarine">
                  <Users size={20} strokeWidth={1.5} aria-hidden />
                </div>
                <p className="text-sm font-semibold">No clients yet. Add your first client.</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Add a name, email and state so your invoices fill in faster.
                </p>
                <button type="button" className="btn-secondary btn-sm mt-4" onClick={startNew}>
                  <Plus size={14} strokeWidth={1.5} aria-hidden />
                  Add client
                </button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-6 text-center text-sm text-ink-muted">No clients match your search.</div>
            ) : (
              <ul className="max-h-[560px] divide-y divide-hairline overflow-y-auto">
                {filtered.map((client) => {
                  const active = selectedId === client.id && !creating;
                  return (
                    <li key={client.id}>
                      <button
                        type="button"
                        onClick={() => selectClient(client)}
                        aria-pressed={active}
                        className={cn(
                          'flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-fast',
                          active ? 'bg-ultramarine-soft' : 'hover:bg-panel-muted',
                        )}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-ink">{client.name || 'Unnamed client'}</span>
                          <span className="mt-0.5 block truncate text-xs text-ink-muted">
                            {[client.contact, client.email].filter(Boolean).join(' · ') || 'No contact details'}
                          </span>
                        </span>
                        {client.state ? (
                          <span className="shrink-0 text-[11px] text-ink-muted">{client.state}</span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="min-w-0 rounded-panel border border-hairline bg-panel" aria-label="Client form">
            {!showForm ? (
              <div className="flex min-h-[280px] flex-col items-center justify-center p-6 text-center">
                <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-panel border border-hairline bg-panel-muted text-ultramarine">
                  <Users size={20} strokeWidth={1.5} aria-hidden />
                </div>
                <h2 className="text-base font-bold">Pick a client to edit, or add a new one.</h2>
                <p className="mt-1 max-w-[40ch] text-sm leading-relaxed text-ink-muted">
                  Saved clients appear in the Details tab of every invoice and quote.
                </p>
                <button type="button" className="btn-secondary mt-4" onClick={startNew}>
                  <Plus size={16} strokeWidth={1.5} aria-hidden />
                  Add client
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="p-4 sm:p-5" noValidate>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="text-base font-bold">{creating ? 'New client' : `Edit ${selected?.name || 'client'}`}</h2>
                  {!creating && selected ? (
                    <button type="button" className="btn-danger btn-sm" onClick={onDelete}>
                      <Trash2 size={14} strokeWidth={1.5} aria-hidden />
                      Delete client
                    </button>
                  ) : null}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="client-name">
                      Client or business name
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      className={cn('input', errors.name && 'border-overdue')}
                      value={form.name}
                      maxLength={120}
                      onChange={(event) => setField('name', event.target.value)}
                      placeholder="Nimbus Foods Pvt Ltd"
                    />
                    {errors.name ? <p className="field-error">{errors.name}</p> : null}
                  </div>
                  <div>
                    <label className="label" htmlFor="client-contact">
                      Contact person
                    </label>
                    <input
                      id="client-contact"
                      type="text"
                      className="input"
                      value={form.contact}
                      maxLength={120}
                      onChange={(event) => setField('contact', event.target.value)}
                      placeholder="Riya Shah"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="client-phone">
                      Phone
                    </label>
                    <input
                      id="client-phone"
                      type="tel"
                      className="input"
                      value={form.phone}
                      maxLength={40}
                      onChange={(event) => setField('phone', event.target.value)}
                      placeholder="+91 98200 41234"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="client-email">
                      Email
                    </label>
                    <input
                      id="client-email"
                      type="email"
                      className={cn('input', errors.email && 'border-overdue')}
                      value={form.email}
                      maxLength={254}
                      onChange={(event) => setField('email', event.target.value)}
                      placeholder="riya.shah@nimbusfoods.in"
                    />
                    {errors.email ? <p className="field-error">{errors.email}</p> : null}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="client-address">
                      Billing address
                    </label>
                    <textarea
                      id="client-address"
                      className="input min-h-[88px] resize-y py-2.5 leading-relaxed"
                      value={form.address}
                      maxLength={400}
                      onChange={(event) => setField('address', event.target.value)}
                      placeholder="4th Floor, Prestige Towers, 99 Residency Road, Bengaluru 560025"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="client-gstin">
                      GSTIN <span className="font-normal">(optional)</span>
                    </label>
                    <input
                      id="client-gstin"
                      type="text"
                      className={cn('input font-mono uppercase', errors.gstin && 'border-overdue')}
                      value={form.gstin}
                      maxLength={15}
                      onChange={(event) => setField('gstin', event.target.value.toUpperCase())}
                      placeholder="29AACCN1234M1Z2"
                    />
                    {errors.gstin ? <p className="field-error">{errors.gstin}</p> : null}
                  </div>
                  <div>
                    <label className="label" htmlFor="client-state">
                      State
                    </label>
                    <select
                      id="client-state"
                      className="input"
                      value={form.state}
                      onChange={(event) => setField('state', event.target.value)}
                    >
                      <option value="">Select state</option>
                      {INDIAN_STATES.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-hairline pt-4">
                  {!creating && selected ? (
                    <button
                      type="button"
                      className="btn-ghost mr-auto"
                      onClick={() => {
                        setSelectedId(null);
                        setForm(EMPTY_FORM);
                        setErrors({});
                      }}
                    >
                      Close
                    </button>
                  ) : null}
                  <button type="submit" className="btn-primary" disabled={saving}>
                    {saving ? <Loader2 size={16} strokeWidth={1.5} className="if-spin" aria-hidden /> : null}
                    Save client
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
