'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { getLeads, Lead } from '@/lib/superadmincontroller';

const formatDate = (value: string) => (value ? new Date(value).toLocaleString() : '');

const FORM_LABELS: Record<string, string> = {
  demo: 'Demo booking',
  founding: 'Founding communities',
  referral: 'Society referral',
  contact: 'Contact',
  whitelabel: 'White-label demo',
};

const FORM_BADGE_CLASSES: Record<string, string> = {
  demo: 'bg-blue-100 text-blue-800',
  founding: 'bg-purple-100 text-purple-800',
  referral: 'bg-green-100 text-green-800',
  contact: 'bg-amber-100 text-amber-800',
  whitelabel: 'bg-pink-100 text-pink-800',
};

const DETAIL_LABELS: Record<string, string> = {
  role: 'Role',
  city: 'City',
  flats: 'Flats',
  currentApp: 'Current app',
  preferredDate: 'Preferred date',
  preferredTime: 'Preferred time',
  timezone: 'Timezone',
  referrerSociety: "Referrer's society",
  referredCity: 'Referred society city',
  contactName: 'Society contact name',
  contactPhone: 'Society contact phone',
  landingPage: 'Landing page',
  utm_source: 'UTM source',
  utm_medium: 'UTM medium',
  utm_campaign: 'UTM campaign',
  utm_term: 'UTM term',
  utm_content: 'UTM content',
  referrer: 'Referrer site',
};

const ATTRIBUTION_KEYS = new Set([
  'landingPage', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'referrer',
]);

const TYPE_NAME_LABELS: Record<string, string> = {
  society: 'Society name',
  developer: 'Developer name',
  builder: 'Builder name',
  business: 'Business name',
};

const COLUMN_COUNT = 10;

const labelFor = (key: string) => DETAIL_LABELS[key] ?? key;

const formLabel = (form: string | null) => (form ? FORM_LABELS[form] ?? form : null);

// One line for the table: what sales needs first for each form.
function detailsSummary(lead: Lead): string {
  const d = lead.Details;
  if (!d) return '';
  if (d.preferredDate) {
    const time = d.preferredTime ? ` at ${d.preferredTime}` : '';
    const tz = d.timezone ? ` (${d.timezone})` : '';
    return `Demo: ${d.preferredDate}${time}${tz}`;
  }
  if (lead.Form === 'referral') {
    return [d.referredCity && `City: ${d.referredCity}`, d.contactName && `Contact: ${d.contactName}`]
      .filter(Boolean)
      .join(' · ');
  }
  return d.landingPage ? `From ${d.landingPage}` : '';
}

function DetailList({ title, entries }: { title: string; entries: [string, unknown][] }) {
  if (entries.length === 0) return null;
  return (
    <div>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">{title}</h3>
      <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1">
        {entries.map(([key, value]) => (
          <React.Fragment key={key}>
            <dt className="text-gray-500">{labelFor(key)}</dt>
            <dd className="break-all text-gray-800">
              {key === 'contactPhone' ? (
                <a href={`tel:${value}`} className="text-blue-600 hover:underline">{String(value)}</a>
              ) : (
                String(value)
              )}
            </dd>
          </React.Fragment>
        ))}
      </dl>
    </div>
  );
}

function LeadDetails({ lead }: { lead: Lead }) {
  const entries = Object.entries(lead.Details ?? {});
  const formEntries = entries.filter(([key]) => !ATTRIBUTION_KEYS.has(key));
  const attributionEntries = entries.filter(([key]) => ATTRIBUTION_KEYS.has(key));

  const leadEntries: [string, unknown][] = [
    ['Source', lead.Form ? `Website · ${formLabel(lead.Form)}` : lead.LeadSource],
  ];
  if (lead.Type) leadEntries.push(['Type', lead.Type]);
  if (lead.TypeName) leadEntries.push([TYPE_NAME_LABELS[lead.Type ?? ''] ?? 'Society / Brand', lead.TypeName]);
  leadEntries.push(['Created', formatDate(lead.CreatedAt)], ['Updated', formatDate(lead.UpdatedAt)]);

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <DetailList title="Lead" entries={leadEntries} />
      <DetailList title="Form details" entries={formEntries} />
      <DetailList title="Attribution" entries={attributionEntries} />
      {entries.length === 0 && (
        <p className="text-gray-500 md:col-span-2">The website sent no form details for this lead.</p>
      )}
      {lead.Notes && (
        <div className="md:col-span-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Notes</h3>
          <p className="whitespace-pre-wrap text-gray-800">{lead.Notes}</p>
        </div>
      )}
    </div>
  );
}

function matchesForm(lead: Lead, formFilter: string) {
  if (formFilter === 'all') return true;
  if (formFilter === 'none') return !lead.Form;
  return lead.Form === formFilter;
}

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [formFilter, setFormFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getLeads();
      setLeads(res.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  // Forms present in the data, so a value not in FORM_LABELS still gets an option.
  const formOptions = useMemo(
    () => Array.from(new Set(leads.map(lead => lead.Form).filter((f): f is string => Boolean(f)))),
    [leads]
  );

  const filteredLeads = useMemo(() => {
    const term = search.trim().toLowerCase();
    return leads.filter(lead => {
      if (!matchesForm(lead, formFilter)) return false;
      if (!term) return true;
      return [
        lead.Name, lead.Email, lead.Phone, lead.Type, lead.TypeName, lead.Status,
        lead.LeadSource, formLabel(lead.Form), lead.Notes,
        ...Object.values(lead.Details ?? {}).map(String),
      ].some(field => field?.toLowerCase().includes(term));
    });
  }, [leads, search, formFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-gray-800">
          Leads{' '}
          {!loading && (
            <span className="text-base font-normal text-gray-500">
              ({filteredLeads.length !== leads.length ? `${filteredLeads.length} of ` : ''}{leads.length})
            </span>
          )}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={formFilter}
            onChange={e => setFormFilter(e.target.value)}
            aria-label="Filter by website form"
            className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
          >
            <option value="all">All forms</option>
            {formOptions.map(form => (
              <option key={form} value={form}>{formLabel(form)}</option>
            ))}
            <option value="none">No form (older leads)</option>
          </select>
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search name, email, phone, city..."
            aria-label="Search leads"
            className="w-64 px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
          <button
            onClick={loadLeads}
            className="px-4 py-2 bg-blue-600 text-white rounded-md shadow hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>
      </div>

      {loading && (
        <div className="p-4 bg-white rounded-md shadow border border-gray-200">Loading leads...</div>
      )}

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-md border border-red-200">{error}</div>
      )}

      {!loading && !error && (
        <div className="overflow-auto bg-white rounded-md shadow border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="px-3 py-2 text-left">ID</th>
                <th className="px-3 py-2 text-left">Name</th>
                <th className="px-3 py-2 text-left">Email</th>
                <th className="px-3 py-2 text-left">Phone</th>
                <th className="px-3 py-2 text-left">Type</th>
                <th className="px-3 py-2 text-left">Society / Brand</th>
                <th className="px-3 py-2 text-left">Source</th>
                <th className="px-3 py-2 text-left">Details</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={COLUMN_COUNT} className="px-3 py-4 text-center text-gray-500">No leads found</td>
                </tr>
              ) : (
                filteredLeads.map(lead => {
                  const expanded = expandedId === lead.id;
                  const summary = detailsSummary(lead);
                  return (
                    <React.Fragment key={lead.id}>
                      <tr className={`align-top ${expanded ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                        <td className="px-3 py-2">{lead.id}</td>
                        <td className="px-3 py-2 font-medium text-gray-800">{lead.Name}</td>
                        <td className="px-3 py-2">
                          <a href={`mailto:${lead.Email}`} className="text-blue-600 hover:underline">{lead.Email}</a>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <a href={`tel:${lead.Phone}`} className="text-blue-600 hover:underline">{lead.Phone}</a>
                        </td>
                        <td className="px-3 py-2 capitalize">{lead.Type ?? ''}</td>
                        <td className="px-3 py-2">{lead.TypeName ?? ''}</td>
                        <td className="px-3 py-2">
                          <div className="capitalize">{lead.LeadSource}</div>
                          {lead.Form && (
                            <span
                              className={`mt-1 inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${FORM_BADGE_CLASSES[lead.Form] ?? 'bg-gray-100 text-gray-700'}`}
                            >
                              {formLabel(lead.Form)}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 max-w-xs">
                          {summary && <div className="text-gray-700">{summary}</div>}
                          <button
                            type="button"
                            onClick={() => setExpandedId(expanded ? null : lead.id)}
                            aria-expanded={expanded}
                            aria-controls={`lead-details-${lead.id}`}
                            className="text-xs text-blue-600 hover:underline"
                          >
                            {expanded ? 'Hide details' : 'View details'}
                          </button>
                        </td>
                        <td className="px-3 py-2 capitalize">{lead.Status}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{formatDate(lead.CreatedAt)}</td>
                      </tr>
                      {expanded && (
                        <tr id={`lead-details-${lead.id}`} className="bg-blue-50">
                          <td colSpan={COLUMN_COUNT} className="px-6 py-4">
                            <LeadDetails lead={lead} />
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
