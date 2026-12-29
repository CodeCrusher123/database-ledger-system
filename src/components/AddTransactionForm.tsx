import { useState } from "react";
import { type Accounts, type Categories } from "../utilities/LedgerTypes";
import { useLedgerStore } from "../store/LedgerStore";
import "../styles/Transactions.css";

interface AddTransactionFormProps {
  accounts: Accounts[];
  categoryList: Categories[];
  defaultAccount: string;
  onClose: () => void;
}

export function AddTransactionForm({
  accounts,
  categoryList,
  defaultAccount,
  onClose,
}: AddTransactionFormProps) {
  const addTransaction = useLedgerStore((s) => s.addTransaction);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    const accountId = String(form.get("account") ?? "");
    const amountCents = Math.round(Number(form.get("amount")) * 100);
    const description = String(form.get("description") ?? "").trim() || null;
    const categoryId = String(form.get("category") ?? "") || null;

    if (!accountId || !amountCents) {
      setFormError("Choose an account and enter a non-zero amount.");
      return;
    }

    setFormError(null);
    setIsSaving(true);
    const { error } = await addTransaction({
      account_id: accountId,
      amount_cents: amountCents,
      category_id: categoryId,
      description,
    });
    setIsSaving(false);

    if (error) setFormError(error.message);
    else onClose();
  }

  return (
    <form className="transaction-card-form" onSubmit={handleSubmit}>
      <label htmlFor="transaction-account">Account</label>
      <select
        id="transaction-account"
        name="account"
        defaultValue={defaultAccount}
        key={defaultAccount}
        required
      >
        {accounts.map((acc) => (
          <option value={acc.id} key={acc.id}>
            {acc.name}
          </option>
        ))}
      </select>

      <label htmlFor="transaction-amount">Amount</label>
      <input
        id="transaction-amount"
        className="transaction-form-input"
        name="amount"
        type="number"
        step="0.01"
        placeholder="Use - for expenses"
        required
        autoFocus
      />

      <label htmlFor="transaction-description">Description</label>
      <input
        id="transaction-description"
        className="transaction-form-input"
        name="description"
        type="text"
        placeholder="Description"
      />

      <label htmlFor="transaction-category">Category</label>
      <select id="transaction-category" name="category">
        <option value="">Uncategorized</option>
        {categoryList.map((cat) => (
          <option value={cat.id} key={cat.id}>
            {cat.name}
          </option>
        ))}
      </select>

      {formError && <p role="alert">{formError}</p>}

      <button
        type="submit"
        disabled={isSaving}
        className="transaction-save-btn"
      >
        {isSaving ? "Saving..." : "Save"}
      </button>
      <button
        type="button"
        onClick={onClose}
        disabled={isSaving}
        className="transaction-cancel-btn"
      >
        Cancel
      </button>
    </form>
  );
}
