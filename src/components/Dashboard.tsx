import {
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useAuthStore } from "../store/AuthStore";
import { useLedgerStore } from "../store/LedgerStore";
import "../styles/Dashboard.css";
import { PageHeader } from "./MobileTopBar";
import type {
  AccountType,
  CategoriesType,
  TransactionType,
} from "../utilities/LedgerTypes";
import { byNewest } from "../utilities/LedgerTypes";
import { motion, AnimatePresence } from "motion/react";
import { SpendingDistributionChart } from "./SpendingDistributionChart";

export type OutletContextType = {
  accounts: AccountType;
  categories: CategoriesType;
  transactions: TransactionType;
  accountsMap: Map<string, string>;
  categoriesMap: Map<string, string>;
  selectedAccountId: string | null;
  setSelectedAccountId: Dispatch<SetStateAction<string | null>>;
};

export function Dashboard() {
  const { accounts, transactions, selectedAccountId, setSelectedAccountId } =
    useOutletContext<OutletContextType>();
  const status = useAuthStore((s) => s.status);
  const navigate = useNavigate();

  const getBalance = useLedgerStore((s) => s.getBalance);
  const fetchAll = useLedgerStore((s) => s.fetchAll);
  const addAccount = useLedgerStore((s) => s.addAccount);

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (status.state === "unauthenticated") navigate("/signin");
  }, [status, navigate]);

  useEffect(() => {
    if (status.state === "authenticated") fetchAll();
  }, [status, fetchAll]);

  const availableAccounts = accounts.state === "loaded" ? accounts.data : [];

  // Total balance: selected account OR all accounts
  const totalBalance = useMemo(() => {
    if (accounts.state !== "loaded") return 0;
    if (selectedAccountId) return getBalance(selectedAccountId);
    return accounts.data.reduce((sum, acc) => sum + getBalance(acc.id), 0);
  }, [accounts, selectedAccountId, getBalance]);

  // Recent transactions: filtered + last 6
  const recentTransactions = useMemo(() => {
    if (transactions.state !== "loaded") return [];
    const filtered = selectedAccountId
      ? transactions.data.filter((t) => t.account_id === selectedAccountId)
      : transactions.data;
    return filtered.toSorted(byNewest).slice(0, 6);
  }, [transactions, selectedAccountId]);

  const isLoading = accounts.state === "idle" || accounts.state === "loading";

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);
    const accountName = String(form.get("account-name") ?? "").trim();

    if (!accountName) {
      setFormError("Account name can't be empty");
      return;
    }
    if (accountName.length > 50) {
      setFormError("Account name can't be longer than 50 characters");
      return;
    }

    setFormError(null);
    setIsSaving(true);
    const { error } = await addAccount({
      name: accountName,
    });
    setIsSaving(false);

    if (error) setFormError(error.message);
    else setIsEditing(false);
  }

  return (
    <main className="dashboard-main" aria-labelledby="dashboard-title">
      <PageHeader title="Dashboard" subtitle="Your overview for today" />
      {/* 1. Total Balance */}
      {isLoading ? (
        <div className="card skeleton-card">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line skeleton-big" />
          <div className="skeleton-line skeleton-small" />
        </div>
      ) : accounts.state === "error" ? (
        <div className="card status-error-card">Failed to load balance</div>
      ) : (
        <div className="card balance-card">
          <p className="balance-label">
            {selectedAccountId ? "Account Balance" : "Total Balance"}
          </p>
          <h1 className="balance-amount">
            ₹
            {(totalBalance / 100).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </h1>
          <div className="dashboard-filter-container">
            <label
              htmlFor="dashboard-filter-account"
              className="dashboard-filter-label"
            >
              Account
            </label>
            <select
              id="dashboard-filter-account"
              value={selectedAccountId ?? ""}
              onChange={(e) => {
                const value = e.target.value;
                setSelectedAccountId(value === "" ? null : value);
              }}
            >
              <option value="">All Accounts</option>
              {availableAccounts.map((acc) => (
                <option value={acc.id} key={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
          <p className="balance-meta">
            {selectedAccountId
              ? "Showing selected account"
              : `${accounts.data.length} accounts`}
          </p>
          {selectedAccountId && (
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setSelectedAccountId(null)}
            >
              Show all accounts
            </button>
          )}
        </div>
      )}

      {/* 2. Quick Actions - always visible */}
      <div className="card quick-actions-card add-account">
        <button
          type="button"
          className="primary-btn"
          onClick={() => {
            navigate("/transactions");
          }}
        >
          Add Transaction
        </button>
        <button
          type="button"
          className="secondary-btn"
          onClick={() => setIsEditing(!isEditing)}
        >
          Add Account
        </button>

        <AnimatePresence>
          {isEditing && (
            <motion.div
              key="account-name-form"
              className="account-form-anim"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", duration: 0.3, bounce: 0 }}
            >
              <form className="account-name-form" onSubmit={handleSubmit}>
                <label htmlFor="account-name-input">Account Name</label>
                <input
                  id="account-name-input"
                  className="account-name-input"
                  name="account-name"
                  type="text"
                  placeholder="name of your New Account"
                  required
                  autoFocus
                />

                {formError && <p role="alert">{formError}</p>}
                <button
                  type="submit"
                  disabled={isSaving}
                  className="account-save-btn"
                >
                  Save
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  className="account-cancel-btn"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3. Recent Transactions */}
      <div className="card transactions-card">
        <div className="card-header-row">
          <h3>Recent Transactions</h3>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              navigate("/transactions");
            }}
          >
            View all →
          </button>
        </div>

        {transactions.state === "idle" || transactions.state === "loading" ? (
          <div>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton-row">
                <div className="skeleton-line skeleton-medium" />
                <div className="skeleton-line skeleton-short" />
              </div>
            ))}
          </div>
        ) : transactions.state === "error" ? (
          <p className="status-error-text">Failed to load transactions</p>
        ) : recentTransactions.length === 0 ? (
          <p className="empty-state-text">
            No transactions yet. Add your first one.
          </p>
        ) : (
          <ul className="recent-tx-list">
            {recentTransactions.map((t) => (
              <li key={t.id} className="recent-tx-item">
                <span className="tx-description">{t.description}</span>
                <span className="tx-amount">
                  ₹
                  {(t.amount_cents / 100).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 4. Reserved for later - Spending / Analytics / Budget */}
      <div className="card spending-card">
        <div className="card-header-row">
          <h3>Spending Breakdown</h3>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => navigate("/analytics")}
          >
            View analytics →
          </button>
        </div>
        <SpendingDistributionChart showHeader={false} />
        <button
          type="button"
          className="secondary-btn"
          onClick={() => navigate("/budget")}
        >
          Go to Budget →
        </button>
      </div>
    </main>
  );
}
