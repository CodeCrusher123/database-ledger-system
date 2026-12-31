import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/AuthStore";
import { useThemeStore } from "./store/ThemeStore";
import { SignIn } from "./pages/SignIn";
import { SignUp } from "./pages/SignUp";
import { ResetPassword } from "./pages/ResetPassword";
import { UpdatePassword } from "./pages/UpdatePassword";
import { Dashboard } from "./components/Dashboard";
import { TransactionsPage } from "./components/Transactions";
import { Analytics } from "./components/Analytics";
import { Budget } from "./components/Budget";
import "./App.css";
import "./styles/Theme.css";
import { useEffect } from "react";
import { Layout } from "./layout/Layout";

function ThemeSync() {
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return null;
}

function App() {
  useEffect(() => {
    const cleanup = useAuthStore.getState().initAuthListener();
    return cleanup;
  }, []);

  return (
    <BrowserRouter>
      <ThemeSync />
      <Routes>
        {/*Auth pages - NO components */}
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/reset" element={<ResetPassword />} />
        <Route path="/update-password" element={<UpdatePassword />} />

        {/*App PAGES*/}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="budget" element={<Budget />} />
        </Route>

        {/*Default and Fallback*/}
        <Route path="/" element={<Navigate to="/signin" />} />
        <Route path="*" element={<Navigate to="/signin" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
