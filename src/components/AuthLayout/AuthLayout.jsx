import { Outlet } from "react-router";
function AuthLayout() {
  return (
    <main className="auth-layout">
      <Outlet />
    </main>
  );
}

export default AuthLayout;
