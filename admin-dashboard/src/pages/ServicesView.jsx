import React, { useState } from 'react';
import { Wrench, UserCheck, Calendar, MapPin, Phone, AlertCircle, CheckCircle } from 'lucide-react';
import { SERVICE_STATUSES } from '../config/schema';

export default function ServicesView({ services = [], onUpdateServiceStatus }) {
  const [filter, setFilter] = useState('all');
  const [technicianInputs, setTechnicianInputs] = useState({});

  const filteredServices = services.filter(s => filter === 'all' || s.status === filter);

  const TECHNICIANS = [
    'Ramesh Kumar (Tech #4 - West Delhi)',
    'Amit Verma (Tech #2 - Noida/Ghaziabad)',
    'Sandeep Patil (Tech #7 - Bengaluru South)',
    'Praveen Nair (Tech #3 - Mumbai Central)'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Service Desk & Technicians</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Dispatch engineers for filter replacements, membrane maintenance, and new installations
          </p>
        </div>

        <div className="flex gap-2">
          {['all', 'open', 'assigned', 'in_progress', 'completed'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition ${
                filter === tab
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.replace('_', ' ')} ({tab === 'all' ? services.length : services.filter(s => s.status === tab).length})
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredServices.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center rounded-xl border border-slate-200 text-slate-400 text-sm">
            No service tickets matching this filter.
          </div>
        ) : (
          filteredServices.map((ticket) => (
            <div key={ticket.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex items-start justify-between gap-2 border-b pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-sky-50 text-sky-600 border border-sky-100">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-400">{ticket.id}</span>
                    <h3 className="font-bold text-slate-900 text-sm">{ticket.serviceType}</h3>
                    <p className="text-xs text-brand-600 font-medium">{ticket.purifierModel}</p>
                  </div>
                </div>

                <select
                  value={ticket.status}
                  onChange={(e) => onUpdateServiceStatus(ticket.id, e.target.value)}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer capitalize ${
                    ticket.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    ticket.status === 'assigned' ? 'bg-sky-50 text-sky-700 border-sky-200' :
                    ticket.status === 'in_progress' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                    'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {SERVICE_STATUSES.map(s => (
                    <option key={s} value={s}>{s.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>

              {/* Details Body */}
              <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">{ticket.customerName}</span>
                  <span className="text-slate-500 font-mono flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {ticket.customerPhone}
                  </span>
                </div>
                <div className="flex items-start gap-1.5 text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{ticket.address}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-500">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Target Date: <strong className="text-slate-700">{ticket.preferredDate}</strong></span>
                </div>
                {ticket.issueDescription && (
                  <div className="pt-1.5 border-t border-slate-200/60 text-slate-600 italic">
                    "{ticket.issueDescription}"
                  </div>
                )}
              </div>

              {/* Technician Assignment */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-1.5 text-xs">
                  <UserCheck className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-500 font-medium">Engineer:</span>
                </div>

                <div className="flex-1 max-w-xs">
                  {ticket.assignedTechnician ? (
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200 block truncate">
                      {ticket.assignedTechnician}
                    </span>
                  ) : (
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          onUpdateServiceStatus(ticket.id, 'assigned', e.target.value);
                        }
                      }}
                      defaultValue=""
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="" disabled>Assign Technician...</option>
                      {TECHNICIANS.map(tech => (
                        <option key={tech} value={tech}>{tech}</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
