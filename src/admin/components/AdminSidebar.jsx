import { useDispatch } from 'react-redux';
import { useNavigate, NavLink } from 'react-router-dom';
import {
  FaBoxOpen,
  FaClipboardList,
  FaEnvelope,
  FaTachometerAlt,
  FaTrashAlt,
  FaUserCircle,
  FaUsers,
  FaSignOutAlt,
} from 'react-icons/fa';

import { logoutAdmin } from '../redux/adminSlice';
import {
  logout as logoutUser,
  closeAuthModal,
} from '../../redux/authSlice';
import { clearCartState } from '../../redux/cartSlice';
import { resetWishlist } from '../../redux/wishlistSlice';

const links = [
  { to: '/admin/profile', label: 'Admin Profile', icon: FaUserCircle },
  { to: '/admin', label: 'Dashboard', end: true, icon: FaTachometerAlt },
  { to: '/admin/products', label: 'Products', icon: FaBoxOpen },
  { to: '/admin/orders', label: 'Orders', icon: FaClipboardList },
  { to: '/admin/customers', label: 'Customers', icon: FaUsers },
  { to: '/admin/messages', label: 'Messages', icon: FaEnvelope },
  { to: '/admin/trash', label: 'Trash Bin', icon: FaTrashAlt },
];

const AdminSidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logoutAdmin());
    dispatch(logoutUser());
    dispatch(clearCartState());
    dispatch(resetWishlist());
    dispatch(closeAuthModal());
    navigate('/', { replace: true }); 
  };

  return (
    <aside className="flex flex-col border-b border-gray-200 bg-[#f5f0e6] p-4 lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:h-screen lg:w-60 lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <h2 className="mb-5 px-3 text-lg font-extrabold tracking-tight text-[#173b32]">
        BUY <span className="text-emerald-700">THINGS</span>
        <span className="mt-1 block text-xs font-semibold uppercase tracking-widest text-gray-500">
          Admin
        </span>
      </h2>

      <nav
        aria-label="Admin navigation"
        className="flex gap-2 overflow-x-auto lg:flex-col"
      >
        {links.map(({ to, label, end, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                isActive
                  ? 'bg-emerald-800 text-white'
                  : 'text-gray-600 hover:bg-emerald-50 hover:text-emerald-800'
              }`
            }
          >
            <Icon aria-hidden="true" className="shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className ="mt-4 flex w-full flex-row items-center justify-start gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold text-gray-600 transition hover:bg-red-50 hover:text-red-700 lg:mt-auto">
      
        <FaSignOutAlt aria-hidden = "true" className ="h-4 w-4 shrink-0" />
        Logout
      </button>
    </aside>
  );
};

export default AdminSidebar;