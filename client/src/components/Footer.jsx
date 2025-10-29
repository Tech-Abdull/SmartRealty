
import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className='bg-slate-800 text-white'>
      <div className='max-w-6xl mx-auto px-4 py-8'>
        <div className='grid grid-cols-1 md:grid-cols-4 gap-8'>
          {/* Company Info */}
          <div>
            <h3 className='text-xl font-bold mb-4'>SmartRealty</h3>
            <p className='text-slate-300 text-sm'>
              Your trusted partner in finding the perfect property. 
              We make real estate simple, smart, and accessible.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className='text-lg font-semibold mb-4'>Quick Links</h4>
            <ul className='space-y-2'>
              <li>
                <Link to='/' className='text-slate-300 hover:text-white text-sm transition'>
                  Home
                </Link>
              </li>
              <li>
                <Link to='/about' className='text-slate-300 hover:text-white text-sm transition'>
                  About
                </Link>
              </li>
              <li>
                <Link to='/search' className='text-slate-300 hover:text-white text-sm transition'>
                  Search Properties
                </Link>
              </li>
              <li>
                <Link to='/appointments' className='text-slate-300 hover:text-white text-sm transition'>
                  Appointments
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className='text-lg font-semibold mb-4'>Resources</h4>
            <ul className='space-y-2'>
              <li>
                <Link to='/favorites' className='text-slate-300 hover:text-white text-sm transition'>
                  Favorites
                </Link>
              </li>
              <li>
                <Link to='/profile' className='text-slate-300 hover:text-white text-sm transition'>
                  My Profile
                </Link>
              </li>
              <li>
                <Link to='/company-signup' className='text-slate-300 hover:text-white text-sm transition'>
                  List Your Property
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h4 className='text-lg font-semibold mb-4'>Connect With Us</h4>
            <p className='text-slate-300 text-sm mb-4'>
              Email: info@smartrealty.com<br />
              Phone: +254 711 222 333
            </p>
            <div className='flex space-x-4'>
              <a href='#' className='text-slate-300 hover:text-white transition'>
                <FaFacebook size={20} />
              </a>
              <a href='#' className='text-slate-300 hover:text-white transition'>
                <FaTwitter size={20} />
              </a>
              <a href='#' className='text-slate-300 hover:text-white transition'>
                <FaInstagram size={20} />
              </a>
              <a href='#' className='text-slate-300 hover:text-white transition'>
                <FaLinkedin size={20} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className='border-t border-slate-700 mt-8 pt-6 text-center'>
          <p className='text-slate-400 text-sm'>
            &copy; {new Date().getFullYear()} SmartRealty. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

