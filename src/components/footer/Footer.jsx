import React, { useState } from 'react'
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const Footer = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    email: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success(`Thanks ${formData.firstName}! You are subscribed 🎉`);
    setFormData({
      firstName: '',
      email: ''
    });
    console.log('Form submitted:', formData);
    // Add your subscription logic here
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  return (
<footer className="bg-black text-white mt-20 py-16 px-8">
        <div className="max-w-7xl mx-auto">
          {/* Logo and Tagline */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 pb-8 border-b border-gray-800">
            <div className="mb-6 md:mb-0">
              <div className="flex items-center gap-2 mb-2">
                <div className="text-orange-600 text-2xl">🏠</div>
                <h3 className="text-3xl font-serif">Realtive</h3>
              </div>
              <p className="text-xs text-gray-400 tracking-wider">OUTSTANDING REAL ESTATE PROJECT</p>
            </div>
            <p className="text-lg font-serif italic text-gray-300">
              Experience the difference in real<br />estate service
            </p>
          </div>

          {/* Footer Links and Newsletter */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            {/* Explore */}
            <div>
              <h4 className="text-white text-lg font-serif mb-6">Explore</h4>
              <ul className="space-y-3">
                <li>
                  <Link to="/" className="text-gray-400 hover:text-white transition-colors text-sm">Home</Link></li>
                <li>
                  <Link to="/latestproperty" className="text-gray-400 hover:text-white transition-colors text-sm">Properties</Link></li>
                <li>
                  <Link to="/services" className="text-gray-400 hover:text-white transition-colors text-sm">Services</Link>
                  </li>
                  <Link to="/about" className="text-gray-400 hover:text-white">About</Link>


                {/* <li> */}
                  {/* <Link to="/about" className="text-gray-400 hover:text-white transition-colors text-sm">About</Link></li> */}
                <li>
                  <Link to="#" className="text-gray-400 hover:text-white transition-colors text-sm">Blog</Link></li>
                <li>
                  <Link to="#" className="text-gray-400 hover:text-white transition-colors text-sm">Team</Link></li>
                <li>
                  <Link to="/faqs" className="text-gray-400 hover:text-white transition-colors text-sm">FAQs</Link></li>
                <li>
                  <Link to="#" className="text-gray-400 hover:text-white transition-colors text-sm">Contact</Link></li>
              </ul>
            </div>

            {/* Socials */}
            <div>
              <h4 className="text-white text-lg font-serif mb-6">Socials</h4>
              <ul className="space-y-3">
                <li><Link to="#" className="text-gray-400 hover:text-white transition-colors text-sm">Instagram</Link></li>
                <li><Link to="#" className="text-gray-400 hover:text-white transition-colors text-sm">Facebook</Link></li>
                <li><Link to="#" className="text-gray-400 hover:text-white transition-colors text-sm">Youtube</Link></li>
                <li><Link to="#" className="text-gray-400 hover:text-white transition-colors text-sm">LinkedIn</Link></li>
              </ul>
            </div>

            {/* Address */}
            <div>
              <h4 className="text-white text-lg font-serif mb-6">Address</h4>
              <div className="text-gray-400 text-sm space-y-4">
                <p>7671 Steve Road, Raleigh<br />Wisconsin 28787</p>
                <div>
                  <p className="text-white mb-2">Contact</p>
                  <p>+1 (251) 567 890 00</p>
                  <p>business.info@email.com</p>
                </div>
              </div>
            </div>

            {/* Newsletter */}
            <div>
              <h4 className="text-white text-lg font-serif mb-6">Join our newsletter</h4>
              <form onSubmit={handleSubmit} className="bg-white p-6 rounded-sm">
                <div className="mb-4">
                  <label className="block text-black text-xs mb-2">
                    FIRST NAME <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="John"
                    className="w-full border-b border-gray-300 py-2 text-black text-sm focus:outline-none focus:border-black"
                    required
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-black text-xs mb-2">
                    EMAIL <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    className="w-full border-b border-gray-300 py-2 text-black text-sm focus:outline-none focus:border-black"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-amber-900 text-white py-3 text-sm tracking-wider hover:bg-amber-800 transition-colors"
                >
                  SUBSCRIBE
                </button>
              </form>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <p>PRIVACY POLICY</p>
            <p>TERMS & SERVICE</p>
          </div>
        </div>
      </footer>  )
}

export default Footer