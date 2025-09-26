import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import OAuth from '../components/OAuth';
import { getApiUrl } from '../utils/constants';

export default function CompanySignUp() {
  const [formData, setFormData] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await fetch(getApiUrl('/api/auth/company-signup'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log(data);
      if (data.success === false) {
        setLoading(false);
        setError(data.message);
        return;
      }
      setLoading(false);
      setError(null);
      if (data.requiresApproval) {
        alert('Company registration submitted successfully! Please wait for admin approval before you can start listing properties.');
        navigate('/sign-in');
      }
    } catch (error) {
      setLoading(false);
      setError(error.message);
    }
  };

  return (
    <div className="p-3 max-w-lg mx-auto">
      <h1 className="text-3xl text-center font-semibold my-7 text-eggplant">
        Real Estate Company Registration
      </h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Username"
          className="border p-3 rounded-lg focus:ring-2 focus:ring-old-rose"
          id="username"
          onChange={handleChange}
          required
        />
        <input
          type="email"
          placeholder="Email"
          className="border p-3 rounded-lg focus:ring-2 focus:ring-old-rose"
          id="email"
          onChange={handleChange}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="border p-3 rounded-lg focus:ring-2 focus:ring-old-rose"
          id="password"
          onChange={handleChange}
          required
        />
        
        <div className="border-t pt-4 mt-4">
          <h3 className="text-lg font-semibold text-eggplant mb-3">Company Information</h3>
          
          <input
            type="text"
            placeholder="Company Name"
            className="border p-3 rounded-lg w-full mb-3 focus:ring-2 focus:ring-old-rose"
            id="companyName"
            onChange={handleChange}
            required
          />
          
          <input
            type="text"
            placeholder="Business License Number"
            className="border p-3 rounded-lg w-full mb-3 focus:ring-2 focus:ring-old-rose"
            id="companyLicense"
            onChange={handleChange}
            required
          />
          
          <input
            type="tel"
            placeholder="Company Phone Number"
            className="border p-3 rounded-lg w-full mb-3 focus:ring-2 focus:ring-old-rose"
            id="companyPhone"
            onChange={handleChange}
            required
          />
          
          <textarea
            placeholder="Company Address"
            className="border p-3 rounded-lg w-full mb-3 focus:ring-2 focus:ring-old-rose resize-vertical"
            id="companyAddress"
            rows="3"
            onChange={handleChange}
            required
          />
        </div>

        <button
          disabled={loading}
          className="bg-old-rose text-white p-3 rounded-lg uppercase hover:bg-rosy-brown disabled:opacity-80 transition-colors"
        >
          {loading ? 'Registering...' : 'Register Company'}
        </button>
        <OAuth />
      </form>
      
      <div className="flex gap-2 mt-5">
        <p>Already have an account?</p>
        <Link to={'/sign-in'}>
          <span className="text-old-rose hover:underline">Sign in</span>
        </Link>
      </div>
      
      <div className="flex gap-2 mt-2">
        <p>Individual client?</p>
        <Link to={'/sign-up'}>
          <span className="text-old-rose hover:underline">Client registration</span>
        </Link>
      </div>
      
      {error && <p className="text-red-500 mt-5">{error}</p>}
      
      <div className="mt-6 p-4 bg-misty-rose rounded-lg">
        <h4 className="font-semibold text-eggplant mb-2">Important Note:</h4>
        <p className="text-sm text-rosy-brown">
          Your company registration will be reviewed by our administrators. 
          You will be able to list properties only after approval. This process 
          typically takes 1-2 business days.
        </p>
      </div>
    </div>
  );
}