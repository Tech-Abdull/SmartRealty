import { useSelector } from "react-redux";
import { Outlet, Navigate } from "react-router-dom";

export default function PrivateRoute() {
  const { currentUser, loading } = useSelector((state) => state.user);

  // Show loading while authentication state is being determined
  if (loading) {
    return (
      <div className="min-h-screen bg-misty-rose flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-eggplant mx-auto"></div>
          <p className="mt-4 text-rosy-brown">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to sign-in if user is not authenticated
  return currentUser ? <Outlet /> : <Navigate to="/sign-in" replace />;
}
