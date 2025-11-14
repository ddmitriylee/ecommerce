import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productsAPI, interactionsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Product } from '../types';

const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [purchased, setPurchased] = useState(false);

  useEffect(() => {
    if (id) {
      loadProduct();
    }
  }, [id]);

  const loadProduct = async () => {
    if (!id) return;
    
    try {
      const data = await productsAPI.getById(id);
      setProduct(data);

      // Track view if authenticated
      if (isAuthenticated) {
        try {
          await interactionsAPI.create({ productId: id, type: 'view' });
        } catch (error) {
          console.error('Failed to track view:', error);
        }
      }
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!id) return;

    try {
      await interactionsAPI.create({ productId: id, type: 'like' });
      setLiked(true);
    } catch (error) {
      console.error('Failed to like product:', error);
    }
  };

  const handlePurchase = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!id) return;

    try {
      await interactionsAPI.create({ productId: id, type: 'purchase' });
      setPurchased(true);
      alert('Purchase recorded! (This is a demo)');
    } catch (error) {
      console.error('Failed to record purchase:', error);
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
  }

  if (!product) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Product not found</div>;
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div>
          {product.imageUrl && (
            <img
              src={product.imageUrl}
              alt={product.name}
              style={{ width: '100%', borderRadius: '8px' }}
            />
          )}
        </div>
        <div>
          <h1 style={{ marginTop: 0 }}>{product.name}</h1>
          <p style={{ fontSize: '1.5rem', color: '#2c3e50', fontWeight: 'bold', marginBottom: '1rem' }}>
            ${product.price.toFixed(2)}
          </p>
          <p style={{ 
            display: 'inline-block', 
            padding: '0.25rem 0.75rem', 
            background: '#ecf0f1', 
            borderRadius: '4px',
            marginBottom: '1rem'
          }}>
            {product.category}
          </p>
          <p style={{ lineHeight: '1.6', marginBottom: '2rem' }}>{product.description}</p>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={handleLike}
              disabled={liked}
              style={{
                padding: '0.75rem 1.5rem',
                background: liked ? '#95a5a6' : '#3498db',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '1rem',
                cursor: liked ? 'not-allowed' : 'pointer',
              }}
            >
              {liked ? '✓ Liked' : 'Like'}
            </button>
            <button
              onClick={handlePurchase}
              disabled={purchased}
              style={{
                padding: '0.75rem 1.5rem',
                background: purchased ? '#95a5a6' : '#27ae60',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '1rem',
                cursor: purchased ? 'not-allowed' : 'pointer',
              }}
            >
              {purchased ? '✓ Purchased' : 'Purchase'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;

