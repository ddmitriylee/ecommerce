import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../api/client';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await adminAPI.getStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading statistics...</div>;
  }

  if (!stats) {
    return <div>Failed to load statistics</div>;
  }

  return (
    <div>
      <h2>Dashboard Statistics</h2>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '1.5rem',
        marginTop: '1rem'
      }}>
        <div style={{
          background: '#f8f9fa',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #ddd',
        }}>
          <h3 style={{ margin: 0, color: '#666' }}>Total Users</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0 0 0', color: '#2c3e50' }}>
            {stats.users}
          </p>
        </div>
        
        <div style={{
          background: '#f8f9fa',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #ddd',
        }}>
          <h3 style={{ margin: 0, color: '#666' }}>Total Products</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0 0 0', color: '#2c3e50' }}>
            {stats.products}
          </p>
        </div>
        
        <div style={{
          background: '#f8f9fa',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #ddd',
        }}>
          <h3 style={{ margin: 0, color: '#666' }}>Total Interactions</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0 0 0', color: '#2c3e50' }}>
            {stats.interactions}
          </p>
        </div>
      </div>

      <div style={{ marginTop: '2rem' }}>
        <h3>Interactions by Type</h3>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
          gap: '1rem',
          marginTop: '1rem'
        }}>
          {stats.interactionsByType.map((item: any) => (
            <div key={item._id} style={{
              background: '#f8f9fa',
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid #ddd',
            }}>
              <strong>{item._id}</strong>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '1.5rem', color: '#3498db' }}>
                {item.count}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

