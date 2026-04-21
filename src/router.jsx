import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout/Layout.jsx";
import AuthLayout from "./components/AuthLayout/AuthLayout.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import { RoleRoute } from "./auth/RoleRoute.jsx";
import Home from "./pages/Home/Home.jsx";
import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import { CoursePresentation } from "./pages/CoursePresentation/CoursePresentation.jsx";
import Profile from "./pages/Profile/Profile.jsx";
import Course from "./pages/Course/Course.jsx";
import ErrorPage from "./pages/Error/ErrorPage.jsx";
import Login from "./pages/Login/Login.jsx";
import Signup from "./pages/Signup/Signup.jsx";
import { Diagnostic } from "./pages/Diagnostic/Diagnostic.jsx";
import { Catalog } from "./pages/Catalog/Catalog.jsx";
import { GroupCatalog } from "./pages/GroupCatalog/GroupCatalog.jsx";
import { AdminPanel } from "./pages/AdminPanel/AdminPanel.jsx";
import { GroupControlPanel } from "./pages/GroupControlPanel/GroupControlPanel.jsx";
import { TeacherPanel } from "./pages/TeacherPanel/TeacherPanel.jsx";
import { TeacherGroupView } from "./pages/TeacherGroupView/TeacherGroupView.jsx";
import { dashboardLoader } from "./loaders/dashboardLoader.js";
import { profileLoader } from "./loaders/profileLoader.js";
import { courseLoader } from "./loaders/courseLoader.js";
import { catalogLoader } from "./loaders/catalogLoader.js";
import { adminLoader } from "./loaders/adminLoader.js";
import { groupLoader } from "./loaders/groupLoader.js";
import { groupCatalogLoader } from "./loaders/groupCatalogLoader.js";
import { teacherLoader } from "./loaders/teacherLoader.js";
import { teacherGroupLoader } from "./loaders/teacherGroupLoader.js";
import { teacherGroupCatalogLoader } from "./loaders/teacherGroupCatalogLoader.js";
import { diagnosticLoader } from "./loaders/diagnosticLoader.js";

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
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
        loader: dashboardLoader,
      },
      {
        path: "profile",
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
        loader: profileLoader,
      },
      {
        path: "courses/:id",
        element: (
          <ProtectedRoute>
            <Course />
          </ProtectedRoute>
        ),
        loader: courseLoader,
        handle: {
          title: (data) => data?.course?.title ?? "Curso",
          cId: (data) => data?.course?.id,
          logo: "course",
          hideFooter: true, // focused learning UI — no footer needed
        },
      },
      {
        path: "courses/:id/presentation",
        element: (
          <ProtectedRoute>
            <CoursePresentation />
          </ProtectedRoute>
        ),
        loader: courseLoader,
      },
      {
        path: "catalog",
        element: <Catalog />,
        loader: catalogLoader,
      },
      {
        path: "admin",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["admin"]}>
              <AdminPanel />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: adminLoader,
      },
      {
        path: "admin/groups/:id",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["admin"]}>
              <GroupControlPanel />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: groupLoader,
      },
      {
        path: "admin/groups/:id/assign-course",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["admin"]}>
              <GroupCatalog />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: groupCatalogLoader,
      },
      {
        path: "teacher",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["teacher"]}>
              <TeacherPanel />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: teacherLoader,
      },
      {
        path: "teacher/groups/:id",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["teacher"]}>
              <TeacherGroupView />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: teacherGroupLoader,
      },
      {
        path: "teacher/groups/:id/assign-course",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["teacher"]}>
              <GroupCatalog />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: teacherGroupCatalogLoader,
      },
    ],
  },
  {
    path: "/auth",
    element: <AuthLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "signup",
        element: <Signup />,
      },
    ],
  },
  {
    path: "/diagnostic",
    element: (
      <ProtectedRoute>
        <Diagnostic />
      </ProtectedRoute>
    ),
    loader: diagnosticLoader,
  },
]);

export default router;
