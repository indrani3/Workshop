
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import './Categories.css';

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadCategories = async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .eq('is_active', true)
        .order('name');

      if (error) {
        console.error('Failed to load categories:', error.message);
        setError('Unable to load categories. Please try again later.');
      } else {
        setCategories(data || []);
      }

      setLoading(false);
    };

    loadCategories();
  }, []);

  return (
    <section className="categories-section" id="categories">

      <div className="categories-heading">
        <span className="categories-label">
          EXPLORE THE OPPORTUNITIES
        </span>

        <h2>
          Choose Your <span>Startup Category</span>
        </h2>

        <p>
          Explore exciting business domains and present
          your innovative startup ideas.
        </p>
      </div>

      {loading ? (
        <p className="categories-status">
          Loading startup categories...
        </p>
      ) : error ? (
        <p className="categories-error">
          {error}
        </p>
      ) : categories.length === 0 ? (
        <p className="categories-status">
          No active categories are available right now.
        </p>
      ) : (
        <div className="categories-grid">
          {categories.map((category, index) => (
            <div className="category-card" key={category.id}>
              <span className="category-number">
                CATEGORY {String(index + 1).padStart(2, '0')}
              </span>

              <h3>{category.name}</h3>

              <span className="category-line"></span>
            </div>
          ))}
        </div>
      )}

    </section>
  );
}

export default Categories;
