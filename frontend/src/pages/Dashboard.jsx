import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext.jsx'
import axios from 'axios'
import { Users, FolderOpen, Activity } from 'lucide-react'

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalClients: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const requests = [
        axios.get('/api/users'),
        axios.get('/api/clients') 
      ];

      const responses = await Promise.all(requests);
      const [employeesRes, clientsRes] = responses;

      const employees = employeesRes.data.users;
      const clients = clientsRes.data; // '/api/clients' gives clients response as an array not json

      if (user.role === 'superadmin') {
        setStats({
          totalEmployees: employees.length,
          totalClients: clients.length, // Show as "Total Clients"
          totalManagers: employees.filter((e) => e?.role === 'manager').length
        });
      } else {
        setStats({
          totalEmployees: employees.length,
          totalClients: clients.length,
          totalManagers: 0 // employees, telecallers and managers don't need to see totalManagers
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending': return 'badge-pending';
      case 'in-progress': return 'badge-in-progress';
      case 'completed': return 'badge-completed';
      case 'cancelled': return 'badge-cancelled';
      default: return 'badge-pending';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl pb-4 mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="card mb-8">
        <h1 className="md:text-3xl font-bold text-gray-900 mb-2">
          {getGreeting()}, {user.name}!
        </h1>
        <p className="text-gray-600 max-sm:text-xs">
          Welcome to your {user.role} dashboard. Here's what's happening today.
        </p>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-6 mb-8">
        <div className="stats-card bg-gradient-to-br from-primary-500 to-primary-700">
          <div className="text-3xl max-sm:text-xl font-bold mb-2">{stats.totalEmployees}</div>
          <div className="flex items-center text-sm opacity-90">
            <Users size={16} className="mr-2" />
            {user.role === 'superadmin' ? 'Total Employees' : user.role === 'manager' ? 'My Team' : 'Team Members'}
          </div>
        </div>

        <div className="stats-card bg-gradient-to-br from-secondary-500 to-secondary-700">
          <div className="text-3xl max-sm:text-xl font-bold mb-2">{stats.totalClients}</div>
          <div className="flex items-center text-sm opacity-90">
            <FolderOpen size={16} className="mr-2" />
            {(user.role === 'employee' || user.role === 'telecaller') ? 'My Clients' : 'Total Clients'}
          </div>
        </div>

        {user.role === 'superadmin' &&
          <div className="stats-card bg-gradient-to-br from-accent-600 to-accent-800">
            <div className="text-3xl max-sm:text-xl font-bold mb-2">{stats.totalManagers}</div>
            <div className="flex items-center text-sm opacity-90">
              <Activity size={16} className="mr-2" />
              Total Managers
            </div>
          </div>
        }
      </div>
    </div>
  )
}

export default Dashboard