import { useSelector } from 'react-redux';

const AdminHeader = () => {
  const admin = useSelector((state) => state.admin?.admin);
  

  return (
    <header className="relative z-30 flex items-center justify-between gap-4 border-b border-gray-200 bg-white px-5 py-4 md:px-8">
      <div>
        <p className="text-sm text-gray-500">Admin dashboard</p>
        <p className="font-semibold text-[#173b32]">
          {admin?.name || 'Store Admin'}
        </p>
      </div>

      
    </header>
  );
};

export default AdminHeader;