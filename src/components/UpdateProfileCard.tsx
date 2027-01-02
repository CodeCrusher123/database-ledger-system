import { useState } from "react";
import { useAuthStore } from "../store/AuthStore";
import { getUserProfileDisplay } from "../utilities/getUserProfileDisplay";
import { Pencil, X } from "lucide-react";
import "../styles/UserProfileCard.css";

export function UserProfileCard() {
  const status = useAuthStore((s) => s.status);
  const updateDisplayName = useAuthStore((s) => s.updateDisplayName);

  const user = status.state === "authenticated" ? status.user : null;
  const { displayName, initials, email } = getUserProfileDisplay(user);

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!user) return null;

  const startEditing = () => {
    setNameInput(user.user_metadata?.full_name || "");
    setErrorMsg(null);
    setIsEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSaving(true);

    const { error } = await updateDisplayName(nameInput);
    setIsSaving(false);

    if (error) {
      setErrorMsg(error);
      return;
    }

    setIsEditing(false);
  };

  return (
    <div className="user-profile-card">
      <div className="user-profile-row">
        <div className="user-avatar-badge" aria-hidden="true">
          {initials}
        </div>

        {!isEditing ? (
          <>
            <div className="user-info-text">
              <span className="user-display-name" title={displayName}>
                {displayName}
              </span>
              <span className="user-email-sub" title={email}>
                {email}
              </span>
            </div>
            <button
              type="button"
              className="user-edit-btn"
              onClick={startEditing}
              title="Edit display name"
            >
              <Pencil size={13} />
            </button>
          </>
        ) : (
          <form className="user-edit-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="user-name-input"
              value={nameInput}
              placeholder="Your name"
              maxLength={40}
              autoFocus
              onChange={(e) => setNameInput(e.target.value)}
            />
            <div className="user-edit-actions">
              <button
                type="submit"
                className="user-save-btn"
                disabled={isSaving}
              >
                {isSaving ? "..." : "Save"}
              </button>
              <button
                type="button"
                className="user-cancel-btn"
                disabled={isSaving}
                onClick={() => setIsEditing(false)}
              >
                <X size={13} />
              </button>
            </div>
          </form>
        )}
      </div>

      {errorMsg && <p className="user-edit-error">{errorMsg}</p>}
    </div>
  );
}
