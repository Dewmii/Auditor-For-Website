import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import AuditPage from "./pages/AuditPage";
import FindingPage from "./pages/FindingPage";
import ReportsPage from "./pages/ReportsPage";
import NotFoundPage from "./pages/NotFoundPage";

// One route per page.
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/audit/:auditId" element={<AuditPage />} />
        <Route path="/audit/:auditId/finding/:findingId" element={<FindingPage />} />
        <Route path="/audit/:auditId/reports" element={<ReportsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}