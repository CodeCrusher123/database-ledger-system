import { useState, useMemo } from "react";
import type { Transactions, TransactionType } from "../utilities/LedgerTypes";
import { assertNever } from "./SideBar";
import type { OutletContextType } from "./Dashboard";
import { useOutletContext } from "react-router-dom";
import { PageHeader } from "./MobileTopBar";
import { useLedgerStore } from "../store/LedgerStore";
import "../styles/Transactions.css";

interface TransactionCardProps {
  input: TransactionType;
  allTransactions: Transactions[];
  transactionsFilter: Transactions[];
  accountsMap: Map<string, string>;
  categoriesMap: Map<string, string>;
}

export function TransactionCard({
  input,
  allTransactions,
  transactionsFilter,
  accountsMap,
  categoriesMap,
}: TransactionCardProps) {
  switch (input.state) {
    case "idle":
      return <p role="status">No transactions loaded yet.</p>;
    case "loading":
      return (
        <table className="skeleton-table-transactions" aria-hidden="true">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Description</th>
              <th scope="col">Category</th>
              <th scope="col">Account</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {/* 8 fake rows, same height as real rows */}
            {Array.from({ length: 8 }).map((_, i) => (
              <tr key={i} className="skeleton-row-transactions">
                <td>
                  <div className="skeleton-bar-transactions" />
                </td>
                <td>
                  <div className="skeleton-bar-transactions wide" />
                </td>
                <td>
                  <div className="skeleton-bar-transactions" />
                </td>
                <td>
                  <div className="skeleton-bar-transactions" />
                </td>
                <td>
                  <div className="skeleton-bar-transactions" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );

    case "error":
      return <p role="alert">Couldn't load transactions. Please try again.</p>;

    case "loaded": {
      if (allTransactions.length === 0) {
        return (
          <p role="status">
            No transactions yet. Add your first transaction to get started.
          </p>
        );
      } else if (transactionsFilter.length === 0) {
        return (
          <p role="status">
            No transactions match your selected filter. Try changing or clearing
            them.
          </p>
        );
      } else {
        return (
          <table>
            <caption className="sr-only">List of transactions</caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Description</th>
                <th scope="col">Category</th>
                <th scope="col">Account</th>
                <th scope="col">Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactionsFilter.map((tx) => {
                const accountName =
                  accountsMap.get(tx.account_id) ?? "Unknown Account";
                const categoryName = tx.category_id
                  ? (categoriesMap.get(tx.category_id) ?? "Unknown Category")
                  : "Unknown Category";

                return (
                  <tr key={tx.id}>
                    <td>
                      {new Date(tx.transaction_date).toLocaleDateString(
                        "en-IN",
                      )}
                    </td>
                    <td>{tx.description}</td>
                    <td>{categoryName}</td>
                    <td>{accountName}</td>
                    <td
                      className={
                        tx.amount_cents < 0
                          ? "amount-negative"
                          : "amount-positive"
                      }
                    >
                      {(tx.amount_cents / 100).toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        );
      }
    }

    default: {
      return assertNever(input);
    }
  }
}

export function TransactionsPage() {
  const {
    accounts,
    transactions,
    categories,
    selectedAccountId,
    setSelectedAccountId,
    accountsMap,
    categoriesMap,
  } = useOutletContext<OutletContextType>();
  const addTransaction = useLedgerStore((s) => s.addTransaction);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const availableAccounts = accounts.state === "loaded" ? accounts.data : [];

  const allTransactions = useMemo(() => {
    if (transactions.state !== "loaded") return [];
    const filtered = selectedAccountId
      ? transactions.data.filter(
          (transaction) => transaction.account_id === selectedAccountId,
        )
      : transactions.data;
    return filtered;
  }, [selectedAccountId, transactions]);

  const transactionsFilter = useMemo(() => {
    if (!selectedCategory) return allTransactions;
    return allTransactions.filter(
      (cat) => cat.category_id === selectedCategory,
    );
  }, [allTransactions, selectedCategory]);

  const categoryList = categories.state == "loaded" ? categories.data : [];

  return (
    <section
      className="transactions-layout"
      aria-labelledby="transactions-title"
    >
      {/*Top Header section*/}
      <PageHeader
        title="Transactions"
        subtitle={`Showing ${transactionsFilter.length} transactions`}
      />

      {/*Filter/Dropdown section*/}
      <section className="filter-container" aria-label="Filter transactions">
        <div className="filter-field">
          <label htmlFor="filter-account" className="filter-label">
            Account
          </label>
          <select
            id="filter-account"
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

        <div className="filter-field">
          <label htmlFor="filter-category" className="filter-label">
            Category
          </label>
          <select
            id="filter-category"
            value={selectedCategory ?? ""}
            onChange={(e) => {
              const value = e.target.value;
              setSelectedCategory(value === "" ? null : value);
            }}
          >
            <option value="">All</option>
            {categoryList.map((cat) => (
              <option value={cat.id} key={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        {isEditing ? (
          <div>
            <form
              className="transaction-card-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!selectedAccountId) return;

                const form = new FormData(e.currentTarget);
                const description = String(
                  form.get("description") ?? "",
                ).trim();
                const amount = Number(form.get("amount"));
                const category = String(form.get("category")) || null;
              }}
            >
              <select
                name="account"
                value={selectedAccountId ?? ""}
                onChange={(e) =>
                  setSelectedAccountId(
                    e.target.value === "" ? null : e.target.value,
                  )
                }
                required
              >
                <option value="" disabled>
                  select an account
                </option>
                {availableAccounts.map((acc) => (
                  <option value={acc.id} key={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>

              <label htmlFor="transaction-amount">Amount</label>
              <input
                name="amount"
                placeholder="Amount"
                type="number"
                step={0.01}
              />

              <label htmlFor="transaction-description">Description</label>
              <input name="description" placeholder="Description" type="text" />

              <select name="category">
                <option value="">Uncategorized</option>
                {categoryList.map((cat) => (
                  <option value={cat.id} key={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </form>
            <p>Hello, it is working</p>
            <button onClick={() => setIsEditing(false)}>Cancel</button>
          </div>
        ) : (
          <div className="filter-field">
            <button
              type="button"
              className="transaction-btn"
              onClick={() => setIsEditing(true)}
            >
              Add Transaction
            </button>
          </div>
        )}
      </section>

      {/*Main Transaction section*/}
      <section className="transaction-container" aria-label="Transactions list">
        <TransactionCard
          input={transactions}
          allTransactions={allTransactions}
          transactionsFilter={transactionsFilter}
          accountsMap={accountsMap}
          categoriesMap={categoriesMap}
        />
      </section>
    </section>
  );
}
