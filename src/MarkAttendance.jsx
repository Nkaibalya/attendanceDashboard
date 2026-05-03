import React, { useState } from "react";
import { X, User, Briefcase, CheckCircle2, Clock } from "lucide-react";

export default function MarkAttendance({ onSubmit, onClose }) {
    const [form, setForm] = useState({ 
        name: "", 
        role: "", 
        status: "present", 
        in: "09:00 AM", 
        dept: "Operations" 
    });

    return (
        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-200/50 overflow-hidden w-full max-w-lg p-10">
            <div className="flex items-center justify-between mb-10">
                <div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">Manual Override</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Admin Panel · New Entry</p>
                </div>
                <button onClick={onClose} className="p-3 bg-slate-100 text-slate-400 hover:text-slate-600 rounded-2xl transition-all">
                    <X size={20} />
                </button>
            </div>

            <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}>
                <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Employee Details</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="relative">
                            <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                            <input
                                placeholder="Full Name"
                                required
                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-red-500/5 focus:border-red-500/20 transition-all"
                                onChange={e => setForm({ ...form, name: e.target.value })}
                            />
                        </div>
                        <div className="relative">
                            <Briefcase size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                            <input
                                placeholder="Role"
                                required
                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-red-500/5 focus:border-red-500/20 transition-all"
                                onChange={e => setForm({ ...form, role: e.target.value })}
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Status</label>
                        <select
                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 outline-none appearance-none"
                            onChange={e => setForm({ ...form, status: e.target.value })}
                        >
                            <option value="present">Full Day</option>
                            <option value="late">Late Arrival</option>
                            <option value="leave">Approved Leave</option>
                            <option value="absent">Mark Absent</option>
                        </select>
                    </div>
                    {/* Dept Selection */}
                    <div className="space-y-2">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Department</label>
                        <select
                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 outline-none appearance-none"
                            onChange={e => setForm({ ...form, dept: e.target.value })}
                        >
                            <option value="Operations">Operations</option>
                            <option value="Engineering">Engineering</option>
                            <option value="Design">Design</option>
                            <option value="Admin">Admin</option>
                            <option value="Sales">Sales</option>
                            <option value="HR">HR</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Initial Punch In</label>
                    <div className="relative">
                        <Clock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                        <input
                            defaultValue="09:00 AM"
                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-mono outline-none"
                            onChange={e => setForm({ ...form, in: e.target.value })}
                        />
                    </div>
                </div>

                <button className="w-full py-5 bg-slate-900 text-white rounded-[1.5rem] font-black text-sm uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-red-600 transition-all flex items-center justify-center gap-3">
                    <CheckCircle2 size={20} /> Authorize & Save Entry
                </button>
            </form>
        </div>
    );
}