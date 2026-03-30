import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout/Layout.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import Home from "./pages/Home/Home.jsx";
import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import Profile from "./pages/Profile/Profile.jsx";
import Course from "./pages/Course/Course.jsx";
import ErrorPage from "./pages/Error/ErrorPage.jsx";
import { dashboardLoader } from "./loaders/dashboardLoader.js";
import { profileLoader } from "./loaders/profileLoader.js";
import { courseLoader } from "./loaders/courseLoader.js";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Home /> },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute isAuthenticated={true}>
            <Dashboard />
          </ProtectedRoute>
        ),
        loader: dashboardLoader,
      },
      { path: "profile", element: <Profile />, loader: profileLoader },
      { path: "course/:id", element: <Course />, loader: courseLoader },
    ],
  },
]);

export default router;
