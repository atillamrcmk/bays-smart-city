// Central route definitions for modular page setup.
import { createBrowserRouter } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import DashboardPage from "../pages/DashboardPage";
import ComplaintsPage from "../pages/ComplaintsPage";
import ComplaintDetailPage from "../pages/ComplaintDetailPage";
import MapPage from "../pages/MapPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "kayitlar", element: <ComplaintsPage /> },
      { path: "kayitlar/:id", element: <ComplaintDetailPage /> },
      { path: "harita", element: <MapPage /> },
    ],
  },
]);
