import { Navigate, useLocation } from 'react-router-dom';

const AdminLogin = () => {
  const location = useLocation();

  return (
    <Navigate
      to="/login"
      replace
      state={{
        from: location.state?.from || { pathname: '/admin' },
      }}
    />
  );
};

export default AdminLogin;