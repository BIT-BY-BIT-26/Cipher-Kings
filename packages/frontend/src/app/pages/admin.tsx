'use client';

import {
  BarChart3, Users, FileText, Shield, Activity, TrendingUp,
  Globe, Server, Clock, AlertTriangle, ArrowUp, ArrowDown
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { useAdminStats } from '../hooks/use-api';

const monthlyData = [
  { month: 'Sep', records: 120, patients: 45, permissions: 67 },
  { month: 'Oct', records: 145, patients: 52, permissions: 89 },
  { month: 'Nov', records: 168, patients: 61, permissions: 102 },
  { month: 'Dec', records: 192, patients: 73, permissions: 118 },
  { month: 'Jan', records: 225, patients: 89, permissions: 143 },
  { month: 'Feb', records: 258, patients: 98, permissions: 167 },
];

const recordTypes = [
  { name: 'Lab Reports', value: 35, color: '#0066FF' },
  { name: 'Prescriptions', value: 28, color: '#0D9488' },
  { name: 'Visit Notes', value: 22, color: '#F59E0B' },
  { name: 'Imaging', value: 10, color: '#8B5CF6' },
  { name: 'Vaccination', value: 5, color: '#EF4444' },
];

const txVolume = [
  { hour: '00', txs: 12 }, { hour: '04', txs: 5 }, { hour: '08', txs: 45 },
  { hour: '12', txs: 78 }, { hour: '16', txs: 92 }, { hour: '20', txs: 38 },
];

export function AdminPage() {
  const { data: stats } = useAdminStats();

  const kpiCards = [
    { label: 'Total Patients', value: stats?.totalPatients != null ? String(stats.totalPatients) : '50,234', change: '+12.5%', up: true, icon: Users, color: 'mc-blue' },
    { label: 'Total Records', value: stats?.totalRecords != null ? String(stats.totalRecords) : '2.1M', change: '+8.3%', up: true, icon: FileText, color: 'mc-teal' },
    { label: 'Total Doctors', value: stats?.totalDoctors != null ? String(stats.totalDoctors) : '15,891', change: '-2.1%', up: false, icon: Shield, color: 'mc-amber' },
    { label: 'Emergency Events', value: '342', change: '+3.7%', up: true, icon: AlertTriangle, color: 'mc-red' },
  ];

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-foreground flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-[var(--mc-blue)]" />
          Admin & Analytics
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Platform-wide metrics and system health</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <div key={kpi.label} className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-9 h-9 rounded-lg bg-[var(--${kpi.color}-light)] flex items-center justify-center`}>
                <kpi.icon className={`w-4 h-4 text-[var(--${kpi.color})]`} />
              </div>
              <span className={`flex items-center gap-0.5 text-xs ${kpi.up ? 'text-[var(--mc-green)]' : 'text-[var(--mc-red)]'}`}>
                {kpi.up ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                {kpi.change}
              </span>
            </div>
            <p className="text-2xl text-foreground">{kpi.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth chart */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-foreground mb-4">Monthly Growth</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="records" fill="var(--mc-blue)" radius={[4, 4, 0, 0]} name="Records" />
              <Bar dataKey="patients" fill="var(--mc-teal)" radius={[4, 4, 0, 0]} name="Patients" />
              <Bar dataKey="permissions" fill="var(--mc-amber)" radius={[4, 4, 0, 0]} name="Permissions" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Record distribution */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-foreground mb-4">Record Distribution</h3>
          <div className="flex items-center gap-8">
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie
                  data={recordTypes}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {recordTypes.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {recordTypes.map((type) => (
                <div key={type.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color }} />
                  <span className="text-xs text-muted-foreground flex-1">{type.name}</span>
                  <span className="text-xs text-foreground">{type.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Transaction volume */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-foreground mb-4">Transaction Volume (Today)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={txVolume}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="hour" stroke="var(--muted-foreground)" fontSize={12} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Area type="monotone" dataKey="txs" stroke="var(--mc-blue)" fill="var(--mc-blue)" fillOpacity={0.1} name="Transactions" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* System Health */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-foreground mb-4">System Health</h3>
          <div className="space-y-4">
            {[
              { label: 'Solana RPC', status: 'Healthy', latency: '45ms', color: 'mc-green' },
              { label: 'IPFS Pinning', status: 'Healthy', latency: '120ms', color: 'mc-green' },
              { label: 'AI Inference', status: 'Healthy', latency: '890ms', color: 'mc-green' },
              { label: 'Encryption Service', status: 'Healthy', latency: '12ms', color: 'mc-green' },
              { label: 'OCR Pipeline', status: 'Degraded', latency: '2.1s', color: 'mc-amber' },
            ].map((service) => (
              <div key={service.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full bg-[var(--${service.color})]`} />
                  <span className="text-sm text-foreground">{service.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">{service.latency}</span>
                  <span className={`text-xs bg-[var(--${service.color}-light)] text-[var(--${service.color})] px-2 py-0.5 rounded-full`}>
                    {service.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Solana Slot</span>
              <span className="text-foreground font-mono">298,453,221</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-1">
              <span className="text-muted-foreground">TPS (platform)</span>
              <span className="text-foreground">{stats?.totalAppointments ?? 142}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}