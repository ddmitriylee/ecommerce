import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { interactionsAPI } from '../api/client';
import type { Interaction } from '../types';

const Profile: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    loadInteractions();
  }, [isAuthenticated, navigate]);

  const loadInteractions = async () => {
    try {
      const data = await interactionsAPI.getMyInteractions({ limit: 50 });
      setInteractions(data.items);
    } catch (error) {
      console.error('Failed to load interactions:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  const getInteractionIcon = (type: string) => {
    switch (type) {
      case 'like': return '❤️';
      case 'purchase': return '🛒';
      case 'rating': return '⭐';
      case 'view': return '👁️';
      default: return '•';
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h2>Profile</h2>
      
      <div style={{ 
        background: '#f8f9fa', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem' 
      }}>
        <h3>{user.name}</h3>
        {user.isAdmin && (
          <p style={{ color: '#27ae60', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            👑 Administrator
          </p>
        )}
        <p><strong>Email:</strong> {user.email}</p>
        {user.age && <p><strong>Age:</strong> {user.age}</p>}
        {user.gender && <p><strong>Gender:</strong> {user.gender}</p>}
        {user.interests && user.interests.length > 0 && (
          <p><strong>Interests:</strong> {user.interests.join(', ')}</p>
        )}
        {user.isAdmin && (
          <div style={{ marginTop: '1rem' }}>
            <a 
              href="/admin" 
              style={{
                display: 'inline-block',
                padding: '0.5rem 1rem',
                background: '#3498db',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px',
              }}
            >
              Go to Admin Panel
            </a>
          </div>
        )}
      </div>

      <h3>Recent Activity</h3>
      {loading ? (
        <p>Loading...</p>
      ) : interactions.length === 0 ? (
        <p>No interactions yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {interactions.map((interaction) => {
            const product = typeof interaction.productId === 'object' ? interaction.productId : null;
            return (
              <div
                key={interaction._id}
                style={{
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  padding: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <span style={{ marginRight: '0.5rem' }}>{getInteractionIcon(interaction.type)}</span>
                  <strong>{interaction.type}</strong>
                  {product && (
                    <span style={{ marginLeft: '0.5rem' }}>
                      - {product.name}
                    </span>
                  )}
                  {interaction.ratingValue && (
                    <span style={{ marginLeft: '0.5rem' }}>
                      ({interaction.ratingValue}/5)
                    </span>
                  )}
                </div>
                <span style={{ color: '#666', fontSize: '0.9rem' }}>
                  {new Date(interaction.createdAt).toLocaleDateString()}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Profile;

