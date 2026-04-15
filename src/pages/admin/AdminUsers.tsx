import { useEffect, useState } from 'react';
import { Search, Ban, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Profile } from '../../types';

export default function AdminUsers() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    setUsers(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleBan = async (userId: string, isBanned: boolean) => {
    setUpdatingId(userId);
    await supabase.from('profiles').update({ is_banned: !isBanned }).eq('id', userId);
    await fetchUsers();
    setUpdatingId(null);
  };

  const setRole = async (userId: string, role: string) => {
    setUpdatingId(userId);
    await supabase.from('profiles').update({ role }).eq('id', userId);
    await fetchUsers();
    setUpdatingId(null);
  };

  const filtered = users.filter(u =>
    u.full_name.toLowerCase().includes(search.toLowerCase()) ||
    u.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <p className="text-gray-400 text-sm mt-1">{users.length} registered users</p>
      </div>

      <div className="relative mb-6">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search users by name or ID..."
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-900 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
        />
      </div>

      <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase">User</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase">Joined</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase">Role</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>{[...Array(5)].map((_, j) => <td key={j} className="px-6 py-4"><div className="h-4 bg-gray-800 rounded animate-pulse" /></td>)}</tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-10 text-center text-gray-400">No users found</td></tr>
              ) : (
                filtered.map(user => (
                  <tr key={user.id} className={`hover:bg-gray-800/50 transition-colors ${user.is_banned ? 'opacity-60' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                          {(user.full_name || 'U')[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{user.full_name || 'No Name'}</p>
                          <p className="text-xs text-gray-400 font-mono">{user.id.slice(0, 12)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={user.role}
                        onChange={e => setRole(user.id, e.target.value)}
                        disabled={updatingId === user.id}
                        className={`appearance-none px-3 py-1 rounded-lg text-xs font-medium border-0 cursor-pointer focus:outline-none ${
                          user.role === 'admin' ? 'bg-amber-500/20 text-amber-400' : 'bg-gray-700 text-gray-300'
                        }`}
                      >
                        <option value="user" className="bg-gray-900">User</option>
                        <option value="admin" className="bg-gray-900">Admin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      {user.is_banned ? (
                        <span className="px-2.5 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full font-medium">Banned</span>
                      ) : (
                        <span className="px-2.5 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full font-medium">Active</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => toggleBan(user.id, user.is_banned)}
                        disabled={updatingId === user.id}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ml-auto disabled:opacity-50 ${
                          user.is_banned
                            ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                            : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                        }`}
                      >
                        {user.is_banned ? <><CheckCircle size={13} /> Activate</> : <><Ban size={13} /> Ban</>}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
