// frontend/src/app/admin/page.jsx
'use client';

import { useState, useEffect } from 'react';
import { Shield, Users, Image, TrendingUp, Plus } from 'lucide-react';
import api from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';

const styles = {
  card: 'bg-white rounded-xl border border-gray-200 shadow-sm',
  btnSecondary:
    'inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-400 text-sm',
  btnGhost:
    'inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900 text-sm',
  badgeDanger:
    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700',
  badgePrimary:
    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700',
};

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users?limit=10'),
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data.users || []);
    } catch (error) {
      console.error('Failed to fetch admin data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCredits = async (userId) => {
    const credits = prompt('Enter credits to add:');
    if (!credits) return;
    try {
      await api.post(`/admin/users/${userId}/credits`, {
        credits: parseInt(credits),
      });
      fetchData();
      alert('Credits added successfully');
    } catch (error) {
      alert('Failed to add credits');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl">
          <Shield className="h-6 w-6 text-red-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600">Manage users and monitor platform activity</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`${styles.card} p-6`}>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.totalUsers || 0}</p>
            </div>
          </div>
        </div>

        <div className={`${styles.card} p-6`}>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
              <Image className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Images</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.totalImages || 0}</p>
            </div>
          </div>
        </div>

        <div className={`${styles.card} p-6`}>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Operations</p>
              <div className="mt-1">
                {stats?.imagesByType?.slice(0, 3).map((type) => (
                  <div key={type._id} className="text-xs text-gray-600">
                    {type._id}: {type.count}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className={`${styles.card} p-6`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Recent Users</h2>
          <button className={styles.btnSecondary} type="button">
            View All Users
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Credits
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold">
                        {u.name?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <div className="text-sm font-medium text-gray-900">{u.name}</div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600">{u.email}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-900">{u.credits}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={u.role === 'admin' ? styles.badgeDanger : styles.badgePrimary}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <button onClick={() => handleAddCredits(u._id)} className={styles.btnGhost} type="button">
                      <Plus className="h-3.5 w-3.5" />
                      Add Credits
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activity Overview */}
      <div className={`${styles.card} p-6 bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-100`}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Activity</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats?.imagesByType?.map((type) => (
            <div key={type._id} className="text-center p-4 bg-white rounded-lg border border-gray-200">
              <p className="text-sm text-gray-600 mb-1 capitalize">{type._id.replace('-', ' ')}</p>
              <p className="text-2xl font-bold text-gray-900">{type.count}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
