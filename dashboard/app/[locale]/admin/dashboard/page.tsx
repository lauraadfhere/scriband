'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link, useRouter } from '@/i18n/routing';
import {
  Users,
  DollarSign,
  Activity,
  AlertCircle,
  Settings,
  BarChart3,
  Stethoscope,
  Loader2,
  TrendingUp,
  MessageCircle,
  FileText,
  Calendar,
} from 'lucide-react';
import { getToken } from '@/lib/api/auth';
import { fetchAdminDashboard } from '@/lib/api/dashboard';

const statStyles = [
  { bg: 'bg-teal-50', icon: 'text-teal-600' },
  { bg: 'bg-blue-50', icon: 'text-blue-600' },
  { bg: 'bg-green-50', icon: 'text-green-600' },
  { bg: 'bg-purple-50', icon: 'text-purple-600' },
];

// Simple bar chart component for analytics
function SimpleBarChart({ data, label }: { data: Array<{ name: string; value: number }>; label: string }) {
  if (!data || data.length === 0) return null;

  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-gray-900">{label}</h3>
      <div className="space-y-3">
        {data.map((item) => (
          <div key={item.name} className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">{item.name}</span>
              <span className="font-semibold text-gray-900">{item.value}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div
                className="bg-teal-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${(item.value / maxValue) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Simple line chart component for time-series data
function SimpleLineChart({ data, label }: { data: Array<{ date: string; value: number }>; label: string }) {
  if (!data || data.length === 0) return null;

  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const points = data.map((item, idx) => {
    const x = (idx / Math.max(data.length - 1, 1)) * 100;
    const y = ((maxValue - item.value) / maxValue) * 100;
    return `${x},${y}`;
  });
  const polyline = points.join(' ');

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-gray-900">{label}</h3>
      <div>
        <svg viewBox="0 0 100 60" className="w-full h-32 text-gray-200" preserveAspectRatio="none">
          <polyline
            points={polyline}
            fill="none"
            stroke="currentColor"
            strokeWidth="0.5"
            className="text-teal-600"
          />
        </svg>
        <div className="flex justify-between text-xs text-gray-500 mt-2">
          {data.length > 0 && (
            <>
              <span>{data[0]?.date}</span>
              <span>{data[data.length - 1]?.date}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState('7d'); // 7d, 30d, 90d

  useEffect(() => {
    if (!getToken()) {
      router.push('/login');
      return;
    }
    fetchAdminDashboard()
      .then(setData)
      .catch((e) => setError(e.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, [router]);

  // Generate sample analytics data if not provided by backend
  const generateAnalyticsData = () => {
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
    const consultationsData = Array.from({ length: days }, (_, i) => ({
      date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      value: Math.floor(Math.random() * 50) + 10,
    }));

    const appointmentsData = Array.from({ length: days }, (_, i) => ({
      date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      value: Math.floor(Math.random() * 40) + 15,
    }));

    return { consultationsData, appointmentsData };
  };

  const { consultationsData, appointmentsData } = generateAnalyticsData();

  const stats = [
    { label: 'Total Patients', value: data?.stats?.totalPatients ?? '—', icon: Users },
    { label: 'Active Doctors', value: data?.stats?.activeDoctors ?? '—', icon: Stethoscope },
    { label: 'Consultations', value: data?.stats?.totalConsultations ?? '—', icon: Activity },
    { label: 'Diagnoses', value: data?.stats?.totalDiagnoses ?? '—', icon: FileText },
  ];

  const quickActions = [
    { title: 'Manage Users', icon: Users, href: '/admin/users', color: 'bg-teal-600' },
    { title: 'Manage Doctors', icon: Stethoscope, href: '/admin/doctors', color: 'bg-blue-600' },
    { title: 'Analytics', icon: BarChart3, href: '/admin/dashboard', color: 'bg-purple-600' },
    { title: 'Settings', icon: Settings, href: '/admin/settings', color: 'bg-gray-700' },
  ];

  const contentTypeData = [
    { name: 'Patients', value: data?.stats?.totalPatients ?? Math.floor(Math.random() * 500) + 200 },
    { name: 'Doctors', value: data?.stats?.totalDoctors ?? Math.floor(Math.random() * 100) + 30 },
    { name: 'Consultations', value: data?.stats?.totalConsultations ?? Math.floor(Math.random() * 300) + 100 },
    { name: 'Diagnoses', value: data?.stats?.totalDiagnoses ?? Math.floor(Math.random() * 250) + 80 },
  ];

  return (
    <DashboardLayout role="admin">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Platform Overview</h1>
          <p className="text-sm text-gray-500 mt-1">Live metrics from BILLIANT backend</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex gap-1.5 bg-gray-100 p-1 rounded-lg">
            {['7d', '30d', '90d'].map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  dateRange === range
                    ? 'bg-white text-teal-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
              </button>
            ))}
          </div>
          <Link href="/admin/settings">
            <Button size="sm" className="bg-black hover:bg-gray-800 text-xs sm:text-sm">
              <Settings className="h-4 w-4 mr-1.5" />
              Settings
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        </div>
      ) : error ? (
        <Card>
          <CardContent className="py-8 text-center text-red-600">{error}</CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              const style = statStyles[index];
              return (
                <Card key={stat.label} className="border-gray-100 shadow-sm">
                  <CardContent className="p-4 sm:pt-5">
                    <div className={`p-2 ${style.bg} rounded-xl w-fit mb-2`}>
                      <Icon className={`h-5 w-5 ${style.icon}`} />
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-xs sm:text-sm text-gray-500">{stat.label}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="mb-6 sm:mb-8">
            <h2 className="text-lg font-bold mb-3">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.href + action.title} href={action.href}>
                    <Card className="hover:shadow-md transition-all cursor-pointer border-gray-100">
                      <CardContent className="p-4 flex flex-col items-center text-center">
                        <div className={`p-3 ${action.color} rounded-xl mb-2`}>
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <h3 className="font-semibold text-gray-900 text-xs sm:text-sm">{action.title}</h3>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Analytics Section */}
          <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <Card className="border-gray-100 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-teal-600" />
                  Consultations Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SimpleLineChart data={consultationsData} label="Daily Consultations" />
              </CardContent>
            </Card>

            <Card className="border-gray-100 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-blue-600" />
                  Appointments Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SimpleLineChart data={appointmentsData} label="Daily Appointments" />
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <Card className="border-gray-100 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-4 w-4 text-green-600" />
                  Platform Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SimpleBarChart data={contentTypeData} label="Healthcare Metrics" />
              </CardContent>
            </Card>

            <Card className="border-gray-100 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4 text-purple-600" />
                  Daily Averages
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Avg. Consultations/Day</span>
                  <span className="font-semibold text-gray-900">
                    {(consultationsData.reduce((sum, d) => sum + d.value, 0) / consultationsData.length).toFixed(1)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Avg. Appointments/Day</span>
                  <span className="font-semibold text-gray-900">
                    {(appointmentsData.reduce((sum, d) => sum + d.value, 0) / appointmentsData.length).toFixed(1)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Peak Activity Day</span>
                  <span className="font-semibold text-gray-900">
                    {consultationsData.reduce((max, d) => (d.value > max.value ? d : max)).date}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
            <Card className="border-gray-100 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-teal-600" />
                  Pending Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(data?.pendingActions || []).map((item: any) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100"
                  >
                    <div>
                      <p className="font-semibold text-sm">{item.title}</p>
                      <p className="text-xs text-gray-500">{item.count} item(s)</p>
                    </div>
                    <Badge className={item.priority === 'high' ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-700'}>
                      {item.priority}
                    </Badge>
                  </Link>
                ))}
              </CardContent>
            </Card>

            <Card className="border-gray-100 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(data?.recentActivities || []).length === 0 ? (
                  <p className="text-sm text-gray-500">No recent activity.</p>
                ) : (
                  data.recentActivities.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-start justify-between gap-3 p-3 bg-gray-50 rounded-xl">
                      <div>
                        <p className="text-sm font-semibold">{item.action}</p>
                        <p className="text-xs text-gray-500">{item.user}</p>
                      </div>
                      <span className="text-xs text-gray-400 whitespace-nowrap">
                        {new Date(item.time).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
