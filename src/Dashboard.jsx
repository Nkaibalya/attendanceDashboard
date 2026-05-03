import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence, useSpring, useTransform } from "framer-motion";
import {
  CalendarDays, RefreshCw, Download, Plus, Search,
  SquarePen, AlertCircle, ChevronLeft, ChevronRight,
  Fingerprint, Calendar as CalendarIcon, CheckCircle2,
  Moon, Sun, Users, UserCheck, UserX, Clock, TrendingUp, X
} from "lucide-react";
import MarkAttendance from "./MarkAttendance";

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "present", label: "Full Day" },
  { key: "absent", label: "Absent" },
  { key: "late", label: "Late/Early" },
  { key: "leave", label: "Time Off" },
];

const getDuration = (inTime, outTime) => {
  if (!inTime || !outTime) return "00:00";
  const parseTime = (t) => {
    const [time, mod] = t.split(" ");
    let [h, m] = time.split(":").map(Number);
    if (mod === "PM" && h < 12) h += 12;
    if (mod === "AM" && h === 12) h = 0;
    return h * 60 + m;
  };
  const diff = parseTime(outTime) - parseTime(inTime);
  if (diff <= 0) return "00:00";
  return `${String(Math.floor(diff / 60)).padStart(2, "0")}:${String(diff % 60).padStart(2, "0")}`;
};

const SS = {
  present: { pill: "bg-emerald-100 text-emerald-800 border border-emerald-200", dpill: "dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700/60", dot: "bg-emerald-500", bar: "#10b981", label: "Present" },
  absent: { pill: "bg-rose-100 text-rose-800 border border-rose-200", dpill: "dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-700/60", dot: "bg-rose-500", bar: "#f43f5e", label: "Absent" },
  late: { pill: "bg-amber-100 text-amber-800 border border-amber-200", dpill: "dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700/60", dot: "bg-amber-500", bar: "#f59e0b", label: "Late" },
  leave: { pill: "bg-sky-100 text-sky-800 border border-sky-200", dpill: "dark:bg-sky-900/40 dark:text-sky-300 dark:border-sky-700/60", dot: "bg-sky-500", bar: "#0ea5e9", label: "On Leave" },
};

const AV = {
  rose: { l: "bg-rose-100 text-rose-700", d: "dark:bg-rose-900/50 dark:text-rose-300" },
  amber: { l: "bg-amber-100 text-amber-700", d: "dark:bg-amber-900/50 dark:text-amber-300" },
  blue: { l: "bg-blue-100 text-blue-700", d: "dark:bg-blue-900/50 dark:text-blue-300" },
  purple: { l: "bg-purple-100 text-purple-700", d: "dark:bg-purple-900/50 dark:text-purple-300" },
  indigo: { l: "bg-indigo-100 text-indigo-700", d: "dark:bg-indigo-900/50 dark:text-indigo-300" },
};

const WEEK_DATA = [
  { day: "Mon", present: 8, absent: 1, leave: 1 },
  { day: "Tue", present: 9, absent: 0, leave: 1 },
  { day: "Wed", present: 7, absent: 2, leave: 1 },
  { day: "Thu", present: 9, absent: 1, leave: 0 },
  { day: "Fri", present: 6, absent: 2, leave: 2 },
  { day: "Sat", present: 4, absent: 1, leave: 0 },
  { day: "Sun", present: 3, absent: 0, leave: 0 },
];

function AnimatedNumber({ value }) {
  const spring = useSpring(0, { stiffness: 60, damping: 20 });
  const display = useTransform(spring, v => Math.round(v));
  const [shown, setShown] = useState(0);
  useEffect(() => { spring.set(value); }, [value]);
  useEffect(() => spring.on("change", v => setShown(Math.round(v))), [spring]);
  return <span>{shown}</span>;
}

function MiniBarChart({ dark }) {
  const max = Math.max(...WEEK_DATA.map(d => d.present + d.absent + d.leave));
  return (
    <div className="flex items-end gap-1.5 h-16">
      {WEEK_DATA.map((d, i) => {
        const total = d.present + d.absent + d.leave;
        const pct = total / max;
        return (
          <div key={d.day} className="flex flex-col items-center gap-1 flex-1">
            <motion.div
              className="w-full rounded-t-md overflow-hidden flex flex-col-reverse"
              style={{ height: `${pct * 52}px` }}
              initial={{ scaleY: 0, originY: 1 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: i * 0.07, duration: 0.5, ease: "easeOut" }}
            >
              <div style={{ height: `${(d.present / total) * 100}%`, background: "#10b981" }} />
              <div style={{ height: `${(d.absent / total) * 100}%`, background: "#f43f5e" }} />
              <div style={{ height: `${(d.leave / total) * 100}%`, background: "#0ea5e9" }} />
            </motion.div>
            <span className={`text-[9px] font-bold ${dark ? "text-slate-500" : "text-slate-400"}`}>{d.day}</span>
          </div>
        );
      })}
    </div>
  );
}

function DonutRing({ rate, dark }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const dash = (rate / 100) * circ;
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <circle cx="36" cy="36" r={r} fill="none"
        stroke={dark ? "#1e293b" : "#f1f5f9"} strokeWidth="7" />
      <motion.circle cx="36" cy="36" r={r} fill="none"
        stroke="#10b981" strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ - dash }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
        style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%" }}
      />
      <text x="36" y="40" textAnchor="middle"
        fill={dark ? "#f1f5f9" : "#0f172a"}
        fontSize="13" fontWeight="800" fontFamily="monospace">
        {rate}%
      </text>
    </svg>
  );
}

export default function AttendanceDashboard() {
  const dateInputRef = useRef(null);
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const [currentDate, setCurrentDate] = useState(new Date(2026, 3, 30));
  const [employees, setEmployees] = useState([
    { id: 1, name: "Pramod Kumar", role: "Service Executive", ini: "PK", av: AV.rose, dept: "Operations", date: "Apr 30", in: "09:00 AM", out: "06:00 PM", status: "present", dur: "09:00" },
    { id: 2, name: "Khushab Chauhan", role: "IT Developer", ini: "KC", av: AV.amber, dept: "Engineering", date: "Apr 30", in: null, out: null, status: "leave", dur: "00:00" },
    { id: 3, name: "Aranyak Chakrbarty", role: "Design Engineer", ini: "AC", av: AV.blue, dept: "Design", date: "Apr 30", in: "09:01 AM", out: null, status: "present", dur: "00:00", miss: true },
    { id: 4, name: "Lucky", role: "Intern", ini: "SU", av: AV.purple, dept: "IT", date: "May 01", in: "10:00 AM", out: "05:00 PM", status: "present", dur: "07:00" },
    { id: 5, name: "Kaibaya", role: "Developer", ini: "SU", av: AV.purple, dept: "IT", date: "May 01", in: "10:00 AM", out: "05:00 PM", status: "present", dur: "07:00" },
  ]);

  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [tempOutTime, setTempOutTime] = useState("");

  const inputDateValue = currentDate.toISOString().split("T")[0];
  const dateString = currentDate.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
  const fullDateDisplay = currentDate.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });

  const stats = useMemo(() => {
    const d = employees.filter(e => e.date === dateString);
    return {
      all: d.length,
      present: d.filter(e => e.status === "present").length,
      absent: d.filter(e => e.status === "absent").length,
      leave: d.filter(e => e.status === "leave").length,
    };
  }, [employees, dateString]);

  const filtered = employees.filter(e =>
    e.date === dateString &&
    (activeFilter === "all" || e.status === activeFilter) &&
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  const attendanceRate = stats.all > 0 ? Math.round((stats.present / stats.all) * 100) : 0;

  const handleDateChange = (e) => { const d = new Date(e.target.value); if (!isNaN(d.getTime())) setCurrentDate(d); };
  const changeDate = (n) => { const d = new Date(currentDate); d.setDate(d.getDate() + n); setCurrentDate(d); };
  const handleRefresh = () => { setIsRefreshing(true); setTimeout(() => setIsRefreshing(false), 800); };
  const handleSync = () => { };
  const handleExport = () => {
    const csv = "Name,Role,Date,Punch In,Punch Out,Status,Duration\n" +
      filtered.map(e => `${e.name},${e.role},${e.date},${e.in || "—"},${e.out || "—"},${e.status},${e.dur}`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `Attendance_${dateString.replace(" ", "_")}.csv`;
    a.click();
  };
  const startEditingOutTime = (emp) => {
    setEditingId(emp.id);
    setTempOutTime(emp.out || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true }));
  };
  const saveQuickPunchOut = (id) => {
    setEmployees(prev => prev.map(emp =>
      emp.id === id ? { ...emp, out: tempOutTime, miss: false, status: "present", dur: getDuration(emp.in, tempOutTime) } : emp
    ));
    setEditingId(null);
  };

  const TimeChip = ({ value }) => value ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg
      bg-slate-800 text-slate-100 dark:bg-slate-700 dark:text-slate-200
      text-[11px] font-bold font-mono tracking-tight">
      <Clock size={10} className="opacity-50 shrink-0" />{value}
    </span>
  ) : <span className="text-slate-300 dark:text-slate-600 font-mono text-xs">—</span>;

  const navBg = dark ? "#161c26" : "#ffffff";
  const pageBg = dark ? "#0d1117" : "#ffffff";

  return (
    <div className={`min-h-screen transition-colors duration-500 font-sans ${dark ? "dark bg-[#0d1117]" : "bg-white"}`}>

      <nav className="sticky top-0 z-50 bg-white dark:bg-[#161c26]
        border-b border-slate-100 dark:border-slate-700/60
        shadow-sm dark:shadow-black/30 px-6 lg:px-8 py-3">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-4">

          <motion.div className="flex items-center gap-3 shrink-0"
            initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.4 }}>
            <div className="relative p-2.5 rounded-2xl bg-red-600 shadow-lg shadow-red-600/30 text-white">
              <CalendarDays size={20} strokeWidth={2.5} />
              <motion.span
                className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white dark:border-[#161c26]"
                animate={{ scale: [1, 1.4, 1] }} transition={{ repeat: Infinity, duration: 2 }}
              />
            </div>
            <div>
              <h1 className="text-[17px] font-black tracking-tight text-slate-900 dark:text-white leading-none">Attendance</h1>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-0.5">HR Dashboard</p>
            </div>
          </motion.div>

          <div className="relative hidden md:block flex-1 max-w-xs">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Search employee…"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none
                bg-slate-100 text-slate-800 placeholder:text-slate-400
                border border-transparent focus:border-red-400 focus:bg-white
                dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500
                dark:border-slate-700 dark:focus:border-red-500 transition-all"
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-1.5">
            <motion.button onClick={() => setDark(!dark)} whileTap={{ scale: 0.9 }}
              className="p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
              <AnimatePresence mode="wait">
                <motion.div key={dark ? "sun" : "moon"}
                  initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}>
                  {dark ? <Sun size={18} /> : <Moon size={18} />}
                </motion.div>
              </AnimatePresence>
            </motion.button>
            <button title='Refresh' onClick={handleRefresh}
              className={`p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all ${isRefreshing ? "animate-spin text-red-500" : ""}`}>
              <RefreshCw size={18} />
            </button>
            <button title='Sync' onClick={handleSync}
              className="p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
              <Fingerprint size={18} />
            </button>
            <button title='Export' onClick={handleExport}
              className="hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold
                bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200
                dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700 transition-all">
              <Download size={14} /> Export
            </button>
            <motion.button title='Add Attendance' onClick={() => setShowMarkModal(true)} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold
                bg-red-600 text-white shadow-md shadow-red-600/30 hover:bg-red-700 transition-all">
              <Plus size={15} strokeWidth={3} />
              <span className="hidden sm:inline">Mark Attendance</span>
              <span className="sm:hidden">Mark</span>
            </motion.button>
          </div>
        </div>
      </nav>

      <main className="max-w-[1600px] mx-auto px-4 md:px-8 py-6 space-y-5">
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { key: "all", label: "Total", Icon: Users, accent: "border-l-4 border-l-slate-400", lIcon: "bg-slate-100 text-slate-600", dIcon: "dark:bg-slate-700 dark:text-slate-300", lVal: "text-slate-800", dVal: "dark:text-white", grad: "from-slate-50 to-white dark:from-slate-800/60 dark:to-slate-800/30" },
              { key: "present", label: "Present", Icon: UserCheck, accent: "border-l-4 border-l-emerald-500", lIcon: "bg-emerald-100 text-emerald-700", dIcon: "dark:bg-emerald-900/50 dark:text-emerald-300", lVal: "text-emerald-700", dVal: "dark:text-emerald-300", grad: "from-emerald-50 to-white dark:from-emerald-900/30 dark:to-slate-800/30" },
              { key: "absent", label: "Absent", Icon: UserX, accent: "border-l-4 border-l-rose-500", lIcon: "bg-rose-100 text-rose-700", dIcon: "dark:bg-rose-900/50 dark:text-rose-300", lVal: "text-rose-700", dVal: "dark:text-rose-300", grad: "from-rose-50 to-white dark:from-rose-900/30 dark:to-slate-800/30" },
              { key: "leave", label: "Leave", Icon: CalendarDays, accent: "border-l-4 border-l-sky-500", lIcon: "bg-sky-100 text-sky-700", dIcon: "dark:bg-sky-900/50 dark:text-sky-300", lVal: "text-sky-700", dVal: "dark:text-sky-300", grad: "from-sky-50 to-white dark:from-sky-900/30 dark:to-slate-800/30" },
            ].map(({ key, label, Icon, accent, lIcon, dIcon, lVal, dVal, grad }, i) => (
              <motion.div key={key}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08, duration: 0.4 }}
                whileHover={{ y: -3, transition: { duration: 0.2 } }}
                className={`flex items-center gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/50
                  bg-gradient-to-br ${grad} ${accent} shadow-sm cursor-default`}>
                <motion.div className={`p-2.5 rounded-xl ${lIcon} ${dIcon}`}
                  whileHover={{ rotate: [0, -8, 8, 0], transition: { duration: 0.4 } }}>
                  <Icon size={18} />
                </motion.div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">{label}</p>
                  <p className={`text-2xl font-black leading-none mt-0.5 ${lVal} ${dVal} tabular-nums`}>
                    <AnimatedNumber value={stats[key]} />
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 0.5 }}
            className="col-span-12 lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-700/50
              bg-white dark:bg-slate-800/50 p-4 flex items-center gap-5">
            <div className="shrink-0">
              <DonutRing rate={attendanceRate} dark={dark} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-2">
                <TrendingUp size={13} className="text-emerald-500" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Weekly</p>
              </div>
              <MiniBarChart dark={dark} />
              <div className="flex gap-3 mt-2">
                {[["#10b981", "Present"], ["#f43f5e", "Absent"], ["#0ea5e9", "Leave"]].map(([c, l]) => (
                  <div key={l} className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full" style={{ background: c }} />
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500">{l}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <motion.div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 dark:border dark:border-slate-700/60"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            {FILTER_TABS.map(t => {
              const cnt = t.key === "all" ? stats.all : employees.filter(e => e.date === dateString && e.status === t.key).length;
              const active = activeFilter === t.key;
              return (
                <motion.button key={t.key} onClick={() => setActiveFilter(t.key)}
                  whileTap={{ scale: 0.95 }}
                  className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-all
                    ${active ? "bg-red-600 text-white shadow-md shadow-red-600/25"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"}`}>
                  {active && (
                    <motion.div layoutId="activeTab"
                      className="absolute inset-0 rounded-xl bg-red-600 -z-10"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    />
                  )}
                  {t.label}
                  <span className={`ml-1 font-mono text-[10px] ${active ? "opacity-70" : "opacity-40"}`}>{cnt}</span>
                </motion.button>
              );
            })}
          </motion.div>

          <motion.div className="flex items-center gap-3"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <div className="hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-2xl
              bg-slate-100 dark:bg-slate-800/80 dark:border dark:border-slate-700/60">
              <motion.span className="w-2 h-2 rounded-full bg-emerald-500"
                animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                transition={{ repeat: Infinity, duration: 2 }} />
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">Rate</span>
              <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">{attendanceRate}%</span>
            </div>

            <div className="flex items-center rounded-2xl overflow-hidden
              bg-slate-100 dark:bg-slate-800/80 dark:border dark:border-slate-700/60">
              <button title='Previous Day' onClick={() => changeDate(-1)}
                className="px-3 py-2.5 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">
                <ChevronLeft size={16} />
              </button>
              <div onClick={() => dateInputRef.current.showPicker()}
                className="relative flex items-center gap-2 px-5 py-2.5 cursor-pointer min-w-[170px] justify-center
                  border-x border-slate-200 dark:border-slate-700
                  hover:bg-slate-200 dark:hover:bg-slate-700/50 transition-all">
                <CalendarIcon size={14} className="text-red-500" />
                <span className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">{fullDateDisplay}</span>
                <input ref={dateInputRef} type="date" value={inputDateValue} onChange={handleDateChange} className="absolute opacity-0 pointer-events-none" />
              </div>
              <button title='Next Day' onClick={() => changeDate(1)}
                className="px-3 py-2.5 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="rounded-[1.75rem] overflow-hidden shadow-md shadow-slate-200/80
            bg-white border border-slate-200
            dark:bg-[#161c26] dark:border-slate-700/50 dark:shadow-black/40">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-700/50">
                  {["Employee", "Date", "Punch In", "Punch Out", "Status", "Duration", "Actions"].map((h, i) => (
                    <th key={h}
                      className={`${i === 0 ? "pl-8 pr-4" : i === 6 ? "px-4 pr-8 text-right" : "px-4"} py-4
                        text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                <AnimatePresence mode="popLayout">
                  {filtered.length > 0 ? filtered.map((emp, rowIdx) => {
                    const ss = SS[emp.status];
                    return (
                      <motion.tr key={emp.id} layout
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ delay: rowIdx * 0.05 }}
                        className="group hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-all">

                        <td className="pl-8 pr-4 py-4">
                          <div className="flex items-center gap-3.5">
                            <motion.div
                              whileHover={{ scale: 1.12, rotate: 4 }}
                              className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs tracking-tight shrink-0 ${emp.av.l} ${emp.av.d}`}>
                              {emp.ini}
                            </motion.div>
                            <div>
                              <p className="text-sm font-black text-slate-900 dark:text-white tracking-tight">{emp.name}</p>
                              <p className="text-[10px] font-bold uppercase tracking-widest mt-0.5 text-slate-400 dark:text-slate-500">{emp.role}</p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-xs font-bold italic font-mono text-slate-400 dark:text-slate-500">{emp.date}</td>

                        <td className="px-4 py-4"><TimeChip value={emp.in} /></td>

                        <td className="px-4 py-4">
                          {editingId === emp.id ? (
                            <div className="flex items-center gap-1.5">
                              <input autoFocus type="text"
                                className="w-24 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold outline-none
                                  bg-white border-2 border-red-400 text-red-700
                                  dark:bg-slate-800 dark:border-red-500/60 dark:text-red-400"
                                value={tempOutTime}
                                onChange={e => setTempOutTime(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && saveQuickPunchOut(emp.id)}
                              />
                              <motion.button onClick={() => saveQuickPunchOut(emp.id)} whileTap={{ scale: 0.85 }}
                                className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/30">
                                <CheckCircle2 size={16} />
                              </motion.button>
                              <motion.button onClick={() => setEditingId(null)} whileTap={{ scale: 0.85 }}
                                className="p-1 rounded-md text-slate-400 hover:bg-slate-100 dark:text-slate-500 dark:hover:bg-slate-700/50">
                                <X size={16} />
                              </motion.button>
                            </div>
                          ) : (
                            <div onClick={() => emp.miss && startEditingOutTime(emp)} className={emp.miss ? "cursor-pointer" : ""}>
                              {emp.out ? <TimeChip value={emp.out} />
                                : emp.miss ? (
                                  <motion.div
                                    animate={{ opacity: [1, 0.6, 1] }} transition={{ repeat: Infinity, duration: 2 }}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wide
                                      bg-red-50 text-red-600 border border-red-200
                                      dark:bg-red-900/20 dark:text-red-400 dark:border-red-800/50">
                                    <AlertCircle size={10} strokeWidth={3} /> Not Mentioned
                                  </motion.div>
                                ) : <span className="text-slate-300 dark:text-slate-600 font-mono text-xs">—</span>
                              }
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${ss.pill} ${ss.dpill}`}>
                            <motion.span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${ss.dot}`}
                              animate={emp.status === "present" ? { scale: [1, 1.5, 1] } : {}}
                              transition={{ repeat: Infinity, duration: 2.5 }}
                            />
                            {ss.label}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-baseline gap-1">
                            <span className="text-sm font-black font-mono tracking-tighter text-slate-800 dark:text-slate-200">{emp.dur}</span>
                            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">hrs</span>
                          </div>
                          {emp.dur !== "00:00" && (
                            <div className="mt-1 h-1 w-16 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                              <motion.div
                                className="h-full rounded-full"
                                style={{ background: ss.bar }}
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min((parseInt(emp.dur) / 9) * 100, 100)}%` }}
                                transition={{ duration: 0.8, delay: rowIdx * 0.05 + 0.3 }}
                              />
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-4 pr-8 text-right">
                          <motion.button onClick={() => startEditingOutTime(emp)} title="Edit"
                            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                            className="p-2 rounded-xl transition-all
                             group-hover:opacity-100
                              text-slate-400 hover:text-emerald-600 hover:bg-emerald-50
                              dark:text-slate-500 dark:hover:text-emerald-400 dark:hover:bg-emerald-900/20">
                            <SquarePen size={15} />
                          </motion.button>
                        </td>
                      </motion.tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan="7" className="py-20 text-center">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                          className="flex flex-col items-center gap-3 text-slate-300 dark:text-slate-700">
                          <CalendarIcon size={44} strokeWidth={1} />
                          <p className="text-sm font-bold uppercase tracking-widest">No records for this date</p>
                        </motion.div>
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </motion.div>
      </main>

      <AnimatePresence>
        {showMarkModal && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-sm"
            style={{ background: "rgba(15,17,23,0.55)" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.88, opacity: 0, y: 20 }}
              transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}>
              <MarkAttendance
                onClose={() => setShowMarkModal(false)}
                onSubmit={data => {
                  const entryDate = currentDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });
                  setEmployees([{
                    ...data, id: Date.now(), date: entryDate,
                    ini: data.name.substring(0, 2).toUpperCase(),
                    av: AV.indigo,
                    dur: getDuration(data.in, data.out || null),
                    miss: !data.out && data.status === "present",
                  }, ...employees]);
                  setShowMarkModal(false);
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}