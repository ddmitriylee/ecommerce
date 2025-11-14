import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { productsAPI } from '../api/client';
import type { Product } from '../types';

const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(20);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    const category = searchParams.get('category') || '';
    setSelectedCategory(category);
    loadProducts(1, category);
  }, [searchParams]);

  const loadProducts = async (pageNum: number, category: string) => {
    setLoading(true);
    try {
      const data = await productsAPI.getAll({ page: pageNum, limit, category: category || undefined });
      setProducts(data.items);
      setTotal(data.total);
      setPage(pageNum);
      
      // Extract unique categories from products
      const uniqueCategories = Array.from(new Set(data.items.map(p => p.category)));
      setCategories(prev => {
        const combined = [...new Set([...prev, ...uniqueCategories])];
        return combined.sort();
      });
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (category: string) => {
    setSearchParams(category ? { category } : {});
  };

  const totalPages = Math.ceil(total / limit);

  if (loading && products.length === 0) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>Products</h2>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => handleCategoryChange('')}
            style={{
              padding: '0.5rem 1rem',
              border: selectedCategory === '' ? '2px solid #3498db' : '1px solid #ddd',
              background: selectedCategory === '' ? '#3498db' : 'white',
              color: selectedCategory === '' ? 'white' : '#333',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              style={{
                padding: '0.5rem 1rem',
                border: selectedCategory === cat ? '2px solid #3498db' : '1px solid #ddd',
                background: selectedCategory === cat ? '#3498db' : 'white',
                color: selectedCategory === cat ? 'white' : '#333',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        {products.map((product) => (
          <Link
            key={product._id}
            to={`/products/${product._id}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div style={{
              border: '1px solid #ddd',
              borderRadius: '8px',
              padding: '1rem',
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            >
              {product.imageUrl && (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '4px' }}
                />
              )}
              <h3 style={{ marginTop: '0.5rem', marginBottom: '0.25rem' }}>{product.name}</h3>
              <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                {product.category}
              </p>
              <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#2c3e50' }}>
                ${product.price.toFixed(2)}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
          <button
            onClick={() => loadProducts(page - 1, selectedCategory)}
            disabled={page === 1}
            style={{
              padding: '0.5rem 1rem',
              border: '1px solid #ddd',
              background: page === 1 ? '#f5f5f5' : 'white',
              borderRadius: '4px',
              cursor: page === 1 ? 'not-allowed' : 'pointer',
            }}
          >
            Previous
          </button>
          <span style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center' }}>
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => loadProducts(page + 1, selectedCategory)}
            disabled={page === totalPages}
            style={{
              padding: '0.5rem 1rem',
              border: '1px solid #ddd',
              background: page === totalPages ? '#f5f5f5' : 'white',
              borderRadius: '4px',
              cursor: page === totalPages ? 'not-allowed' : 'pointer',
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Products;

