import { useState, type FormEvent } from "react";
import { type Accounts, type Categories } from "../utilities/LedgerTypes";
import { useLedgerStore } from "../store/LedgerStore";

interface AddTransactionFormProp {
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
}: AddTransactionFormProp) {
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

  return <div></div>;
}
