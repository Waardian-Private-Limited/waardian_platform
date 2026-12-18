'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { getLeads, Lead } from '@/lib/superadmincontroller';

const formatDate = (value: string) => (value ? new Date(value).toLocaleString() : '');

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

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

  const filteredLeads = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return leads;
    return leads.filter(lead =>
      [lead.Name, lead.Email, lead.Phone, lead.Type, lead.TypeName, lead.Status]
        .some(field => field?.toLowerCase().includes(term))
    );
  }, [leads, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-gray-800">
          Leads {!loading && <span className="text-base font-normal text-gray-500">({leads.length})</span>}
        </h1>
        <div className="flex items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search name, email, phone..."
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
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Source</th>
                <th className="px-3 py-2 text-left">Notes</th>
                <th className="px-3 py-2 text-left">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-3 py-4 text-center text-gray-500">No leads found</td>
                </tr>
              ) : (
                filteredLeads.map(lead => (
                  <tr key={lead.id} className="hover:bg-gray-50 align-top">
                    <td className="px-3 py-2">{lead.id}</td>
                    <td className="px-3 py-2 font-medium text-gray-800">{lead.Name}</td>
                    <td className="px-3 py-2">
                      <a href={`mailto:${lead.Email}`} className="text-blue-600 hover:underline">{lead.Email}</a>
                    </td>
                    <td className="px-3 py-2">
                      <a href={`tel:${lead.Phone}`} className="text-blue-600 hover:underline">{lead.Phone}</a>
                    </td>
                    <td className="px-3 py-2">{lead.Type ?? ''}</td>
                    <td className="px-3 py-2">{lead.TypeName ?? ''}</td>
                    <td className="px-3 py-2 capitalize">{lead.Status}</td>
                    <td className="px-3 py-2">{lead.LeadSource}</td>
                    <td className="px-3 py-2 max-w-xs text-gray-600">{lead.Notes ?? ''}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{formatDate(lead.CreatedAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
