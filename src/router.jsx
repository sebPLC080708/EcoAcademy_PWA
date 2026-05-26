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
import { MyContent } from "./pages/MyContent/MyContent.jsx";
import { Diagnostic } from "./pages/Diagnostic/Diagnostic.jsx";
import { Catalog } from "./pages/Catalog/Catalog.jsx";
import { IndividualProfile } from "./pages/IndividualProfile/IndividualProfile.jsx";
import { GroupManager } from "./pages/GroupManager/GroupManager.jsx";
import { GroupCatalog } from "./pages/GroupCatalog/GroupCatalog.jsx";
import { AdminPanel } from "./pages/AdminPanel/AdminPanel.jsx";
import { CourseBuilder } from "./pages/CourseBuilder/CourseBuilder.jsx";
import { LessonsForm } from "./pages/LessonsForm/LessonsForm.jsx";
import { UserGroupView } from "./pages/UserGroupView/UserGroupView.jsx";
import { TeacherPanel } from "./pages/TeacherPanel/TeacherPanel.jsx";
import { AchievementsPage } from "./pages/Achievements/AchievementsPage.jsx";
import { dashboardLoader } from "./loaders/dashboardLoader.js";
import { profileLoader } from "./loaders/profileLoader.js";
import { courseLoader } from "./loaders/courseLoader.js";
import { catalogLoader } from "./loaders/catalogLoader.js";
import { adminLoader } from "./loaders/adminLoader.js";
import { groupCatalogLoader } from "./loaders/groupCatalogLoader.js";
import { teacherLoader } from "./loaders/teacherLoader.js";
import { teacherGroupCatalogLoader } from "./loaders/teacherGroupCatalogLoader.js";
import { diagnosticLoader } from "./loaders/diagnosticLoader.js";
import { groupManagerLoader } from "./loaders/groupManagerLoader.js";
import { courseBuilderLoader } from "./loaders/courseBuilderLoader.js";
import { myContentLoader } from "./loaders/myContentLoader.js";
import { courseEditLoader } from "./loaders/courseEditLoader.js";
import { userGroupViewLoader } from "./loaders/userGroupViewLoader.js";
import { individualProfileLoader } from "./loaders/individualProfileLoaders.js";
import { achievementsLoader } from "./loaders/achievementsLoader.js";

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
          hideFooter: true,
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
        path: "groups/:id",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["teacher", "admin"]}>
              <GroupManager />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: groupManagerLoader,
      },
      {
        path: "groups/:id/assign-course",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["teacher", "admin"]}>
              <GroupCatalog />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: groupCatalogLoader,
      },
      {
        path: "courses/new",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["teacher", "admin"]}>
              <CourseBuilder />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: courseBuilderLoader,
      },
      {
        path: "lessons/new",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["teacher", "admin"]}>
              <LessonsForm />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: courseBuilderLoader,
      },
      {
        path: "my-content",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["teacher", "admin"]}>
              <MyContent />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: myContentLoader,
      },
      {
        path: "courses/:id/edit",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["teacher", "admin"]}>
              <CourseBuilder />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: courseEditLoader,
      },
      {
        path: "groups/me",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["student"]}>
              <UserGroupView />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: userGroupViewLoader,
      },
      {
        path: "users/:id",
        element: (
          <ProtectedRoute>
            <IndividualProfile />
          </ProtectedRoute>
        ),
        loader: individualProfileLoader,
      },
      {
        path: "me/achievements",
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={["student"]}>
              <AchievementsPage />
            </RoleRoute>
          </ProtectedRoute>
        ),
        loader: achievementsLoader,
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
