
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import './Registration.css';

function Registration() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
const [selectedCategory, setSelectedCategory] = useState('');
const [customCategory, setCustomCategory] = useState('');
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
const [categoryDraft, setCategoryDraft] = useState('');
  // LOAD CATEGORIES
  useEffect(() => {
    const loadCategories = async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .eq('is_active', true)
        .order('name');

      if (error) {
        console.error('Failed to load categories:', error.message);
      } else {
        setCategories(data || []);
      }

      setCategoriesLoading(false);
    };

    loadCategories();
  }, []);

  // REGISTER TEAM
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    const formData = new FormData(event.target);

    const emails = [1, 2, 3].map((number) =>
      formData
        .get(`member${number}Email`)
        .trim()
        .toLowerCase()
    );

    // Check for duplicate member email addresses within the team
    if (new Set(emails).size !== emails.length) {
      alert('Each team member must use a different email address.');
      return;
    }

    const members = [1, 2, 3].map((number) => ({
      full_name: formData.get(`member${number}Name`).trim(),
      email: emails[number - 1],
      department: formData.get(`member${number}Department`).trim()
    }));

    const registeredTeamName = formData.get('teamName').trim();
const categoryId = formData.get('category');
const finalCustomCategory = customCategory.trim();

const selectedCategoryData = categories.find(
  (category) => category.id === categoryId
);

const isOthersCategory = selectedCategoryData?.name === 'Others';

if (isOthersCategory && !finalCustomCategory) {
  alert('Please enter your startup category.');
  return;
}

    try {
      setSubmitting(true);

     const { data, error } = await supabase.rpc('register_team', {
  p_team_name: registeredTeamName,
  p_category_id: categoryId,
  p_members: members,
  p_custom_category: isOthersCategory ? finalCustomCategory : null
});

      if (error) {
        console.error('Registration error:', error);
        alert(error.message);
        return;
      }

      if (data.already_registered) {
        // Existing team: do not create another registration
        navigate('/leaderboard');
        return;
      }

      if (!data.success) {
        alert(data.message || 'Registration could not be completed.');
        return;
      }

      // New team registered successfully
      navigate('/leaderboard');

    } catch (error) {
      console.error('Unexpected error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="registration-section" id="register">
      <div className="registration-container">

        {/* SECTION HEADING */}
        <div className="registration-heading">
          <span className="registration-label">
            BE PART OF THE COMPETITION
          </span>

          <h2>
            Register Your <span>Startup Team</span>
          </h2>

          <p>
            Bring your idea to the stage. Register your team
            and get ready to pitch your startup.
          </p>
        </div>

        {/* REGISTRATION CARD */}
        <div className="registration-card">
          <div className="registration-form-content">
            <h3>Team Registration</h3>
            <p>Enter your startup and team member details.</p>

            <form
              className="registration-form"
              onSubmit={handleSubmit}
            >
              <div className="form-group">
                <label htmlFor="teamName">Team Name</label>
                <input
                  type="text"
                  id="teamName"
                  name="teamName"
                  placeholder="Enter your team name"
                  required
                />
              </div>

              <div className="form-group">
  <label htmlFor="category">Startup Category</label>

  <select
    id="category"
    name="category"
    value={selectedCategory}
    onChange={(event) => {
      const newCategoryId = event.target.value;
      setSelectedCategory(newCategoryId);

      const selected = categories.find(
        (category) => category.id === newCategoryId
      );

      if (selected?.name === 'Others') {
        setCategoryDraft(customCategory);
        setShowCategoryDialog(true);
      } else {
        setCustomCategory('');
        setCategoryDraft('');
        setShowCategoryDialog(false);
      }
    }}
    required
    disabled={categoriesLoading || categories.length === 0}
  >
    <option value="" disabled>
      {categoriesLoading
        ? 'Loading categories...'
        : categories.length === 0
          ? 'Categories coming soon'
          : 'Select your startup category'}
    </option>

    {categories.map((category) => (
      <option key={category.id} value={category.id}>
        {category.name}
      </option>
    ))}
  </select>

  {categories.find(
    (category) => category.id === selectedCategory
  )?.name === 'Others' && customCategory && (
    <p className="selected-custom-category">
      Your category: <strong>{customCategory}</strong>
    </p>
  )}
</div>

              <h3 className="form-subheading">
                Team Member Details
              </h3>

              {[1, 2, 3].map((number) => (
                <div className="member-group" key={number}>
                  <h4>
                    {number === 1
                      ? 'Member 1 (Team Leader)'
                      : `Member ${number}`}
                  </h4>

                  <div className="form-group">
                    <label htmlFor={`member${number}Name`}>
                      Full Name
                    </label>
                    <input
                      type="text"
                      id={`member${number}Name`}
                      name={`member${number}Name`}
                      placeholder="Enter full name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor={`member${number}Email`}>
                      {number === 1
                        ? 'Team Leader Email Address'
                        : 'Email Address'}
                    </label>
                    <input
                      type="email"
                      id={`member${number}Email`}
                      name={`member${number}Email`}
                      placeholder="Enter email address"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor={`member${number}Department`}>
                      Department
                    </label>
                    <input
                      type="text"
                      id={`member${number}Department`}
                      name={`member${number}Department`}
                      placeholder="Enter your department"
                      required
                    />
                  </div>
                </div>
              ))}

              <button
                type="submit"
                className="registration-button"
                disabled={submitting || categoriesLoading}
              >
                {submitting
                  ? 'Submitting Registration...'
                  : 'Submit Registration'}
              </button>
              {showCategoryDialog && (
  <div className="category-modal-overlay">
    <div
      className="category-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
    >
      <h3 id="category-modal-title">
        Enter Your Startup Category
      </h3>

      <p>
        Tell us which category best describes your startup idea.
      </p>

      <input
        type="text"
        placeholder="e.g. AI-powered Agriculture"
        value={categoryDraft}
        maxLength={100}
        autoFocus
        onChange={(event) => setCategoryDraft(event.target.value)}
      />

      <div className="category-modal-actions">
        <button
          type="button"
          onClick={() => {
            setShowCategoryDialog(false);
            setSelectedCategory('');
            setCategoryDraft('');
            setCustomCategory('');
          }}
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => {
            if (!categoryDraft.trim()) {
              alert('Please enter your startup category.');
              return;
            }

            setCustomCategory(categoryDraft.trim());
            setShowCategoryDialog(false);
          }}
        >
          Save Category
        </button>
      </div>
    </div>
  </div>
)}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Registration;
