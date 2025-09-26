import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getApiUrl } from '../utils/constants';

export default function AdminDashboard() {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [pendingCompanies, setPendingCompanies] = useState([]);
  const [approvedCompanies, setApprovedCompanies] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Redirect if not admin
    if (!currentUser || currentUser.role !== 'admin') {
      navigate('/');
      return;
    }
    
    fetchStats();
  }, [currentUser, navigate]);

  const fetchStats = async () => {
    try {
      const res = await fetch(getApiUrl('/api/admin/stats'), {
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok) {
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchPendingCompanies = async () => {
    setLoading(true);
    try {
      const res = await fetch(getApiUrl('/api/admin/companies/pending'), {
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok) {
        setPendingCompanies(data);
      }
    } catch (error) {
      console.error('Error fetching pending companies:', error);
    }
    setLoading(false);
  };

  const fetchApprovedCompanies = async () => {
    setLoading(true);
    try {
      const res = await fetch(getApiUrl('/api/admin/companies/approved'), {
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok) {
        setApprovedCompanies(data);
      }
    } catch (error) {
      console.error('Error fetching approved companies:', error);
    }
    setLoading(false);
  };

  const fetchAllUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(getApiUrl('/api/admin/users'), {
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok) {
        setAllUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
    setLoading(false);
  };

  const approveCompany = async (companyId) => {
    try {
      const res = await fetch(getApiUrl(`/api/admin/companies/${companyId}/approve`), {
        method: 'PUT',
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok) {
        alert('Company approved successfully!');
        fetchPendingCompanies();
        fetchStats();
      } else {
        alert(data.message || 'Error approving company');
      }
    } catch (error) {
      console.error('Error approving company:', error);
      alert('Error approving company');
    }
  };

  const rejectCompany = async (companyId, reason) => {
    try {
      const res = await fetch(getApiUrl(`/api/admin/companies/${companyId}/reject`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (res.ok) {
        alert('Company approval revoked');
        fetchPendingCompanies();
        fetchStats();
      } else {
        alert(data.message || 'Error rejecting company');
      }
    } catch (error) {
      console.error('Error rejecting company:', error);
      alert('Error rejecting company');
    }
  };

  const TabButton = ({ id, label, count }) => (
    <button
      onClick={() => {
        setActiveTab(id);
        if (id === 'pending') fetchPendingCompanies();
        if (id === 'approved') fetchApprovedCompanies();
        if (id === 'users') fetchAllUsers();
      }}
      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
        activeTab === id
          ? 'bg-old-rose text-white'
          : 'bg-misty-rose text-eggplant hover:bg-old-rose hover:text-white'
      }`}
    >
      {label} {count !== undefined && `(${count})`}
    </button>
  );

  const CompanyCard = ({ company, isPending = false }) => (
    <div className="bg-white p-6 rounded-lg shadow-md border border-dun">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-eggplant">{company.companyName}</h3>
          <p className="text-rosy-brown">{company.email}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          company.isApproved 
            ? 'bg-green-100 text-green-800' 
            : 'bg-yellow-100 text-yellow-800'
        }`}>
          {company.isApproved ? 'Approved' : 'Pending'}
        </span>
      </div>
      
      <div className="space-y-2 mb-4">
        <p><span className="font-medium">License:</span> {company.companyLicense}</p>
        <p><span className="font-medium">Phone:</span> {company.companyPhone}</p>
        <p><span className="font-medium">Address:</span> {company.companyAddress}</p>
        <p><span className="font-medium">Registered:</span> {new Date(company.createdAt).toLocaleDateString()}</p>
      </div>

      {isPending && (
        <div className="flex gap-2">
          <button
            onClick={() => approveCompany(company._id)}
            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
          >
            Approve
          </button>
          <button
            onClick={() => {
              const reason = prompt('Reason for rejection (optional):');
              rejectCompany(company._id, reason || '');
            }}
            className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors"
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-eggplant mb-8">Admin Dashboard</h1>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-4 mb-8">
        <TabButton id="overview" label="Overview" />
        <TabButton 
          id="pending" 
          label="Pending Companies" 
          count={stats.pendingCompanies} 
        />
        <TabButton 
          id="approved" 
          label="Approved Companies" 
          count={stats.approvedCompanies} 
        />
        <TabButton 
          id="users" 
          label="All Users" 
          count={stats.totalUsers} 
        />
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md border border-dun">
            <h3 className="text-lg font-semibold text-eggplant mb-2">Total Users</h3>
            <p className="text-3xl font-bold text-old-rose">{stats.totalUsers || 0}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md border border-dun">
            <h3 className="text-lg font-semibold text-eggplant mb-2">Pending Companies</h3>
            <p className="text-3xl font-bold text-yellow-600">{stats.pendingCompanies || 0}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md border border-dun">
            <h3 className="text-lg font-semibold text-eggplant mb-2">Approved Companies</h3>
            <p className="text-3xl font-bold text-green-600">{stats.approvedCompanies || 0}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md border border-dun">
            <h3 className="text-lg font-semibold text-eggplant mb-2">Regular Clients</h3>
            <p className="text-3xl font-bold text-rosy-brown">
              {stats.roleBreakdown?.client || 0}
            </p>
          </div>
        </div>
      )}

      {activeTab === 'pending' && (
        <div>
          <h2 className="text-2xl font-semibold text-eggplant mb-6">Pending Company Approvals</h2>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : pendingCompanies.length === 0 ? (
            <div className="text-center py-8 text-rosy-brown">No pending companies</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {pendingCompanies.map((company) => (
                <CompanyCard key={company._id} company={company} isPending={true} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'approved' && (
        <div>
          <h2 className="text-2xl font-semibold text-eggplant mb-6">Approved Companies</h2>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : approvedCompanies.length === 0 ? (
            <div className="text-center py-8 text-rosy-brown">No approved companies</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {approvedCompanies.map((company) => (
                <CompanyCard key={company._id} company={company} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div>
          <h2 className="text-2xl font-semibold text-eggplant mb-6">All Users</h2>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-misty-rose">
                  <tr>
                    <th className="px-6 py-3 text-left text-eggplant font-semibold">Username</th>
                    <th className="px-6 py-3 text-left text-eggplant font-semibold">Email</th>
                    <th className="px-6 py-3 text-left text-eggplant font-semibold">Role</th>
                    <th className="px-6 py-3 text-left text-eggplant font-semibold">Status</th>
                    <th className="px-6 py-3 text-left text-eggplant font-semibold">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers.map((user, index) => (
                    <tr key={user._id} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                      <td className="px-6 py-4">{user.username}</td>
                      <td className="px-6 py-4">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                          user.role === 'admin' ? 'bg-red-100 text-red-800' :
                          user.role === 'company' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {user.role === 'company' ? (
                          <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                            user.isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {user.isApproved ? 'Approved' : 'Pending'}
                          </span>
                        ) : (
                          <span className="text-gray-500">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4">{new Date(user.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}