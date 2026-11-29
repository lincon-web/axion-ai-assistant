
import { useState } from "react";
import {
  UserRound,
  ShieldCheck,
  Database,
  Download,
  LockKeyhole,
  Info,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  LoaderCircle,
  X,
  Eye,
  EyeOff,
  KeyRound,
} from "lucide-react";

import type { Conversation } from "../../../types/conversation";
import type { AuthUser } from "../../../lib/api";

import {
  getConversationHistory,
  deleteAccount,
  changePassword,
} from "../../../lib/api";

type AccountSettingsProps = {
  conversations: Conversation[];
  user: AuthUser | null;
  onAccountDeleted: () => void;
};

export default function AccountSettings({
  conversations,
  user,
  onAccountDeleted,
}: AccountSettingsProps) {
  const [exported, setExported] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // PASSWORD MANAGEMENT
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordUpdated, setPasswordUpdated] = useState(false);

  // EXPORT ACCOUNT DATA
  const handleExport = async () => {
    try {
      setExporting(true);
      setExported(false);
      setExportError("");

      const fullConversations = await Promise.all(
        conversations.map(async (conversation) => {
          const history = await getConversationHistory(conversation.id);

          return {
            ...conversation,
            messages: history.messages,
          };
        })
      );

      const exportData = {
        application: "AXION",
        exportedAt: new Date().toISOString(),
        account: {
          name: user?.name ?? "",
          email: user?.email ?? "",
        },
        conversations: fullConversations,
      };

      const blob = new Blob(
        [JSON.stringify(exportData, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `axion-data-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      setExported(true);
    } catch (error) {
      setExportError(
        error instanceof Error
          ? error.message
          : "Unable to export your account data."
      );
    } finally {
      setExporting(false);
    }
  };

  // CHANGE PASSWORD
  const resetPasswordForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
    setShowPasswords(false);
  };

  const handleChangePassword = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please complete all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(
        "Your new password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Your new passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "Your new password must be different from your current password."
      );
      return;
    }

    try {
      setUpdatingPassword(true);

      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });

      resetPasswordForm();
      setShowPasswordDialog(false);
      setPasswordUpdated(true);
    } catch (error) {
      setPasswordError(
        error instanceof Error
          ? error.message
          : "Unable to update your password. Please try again."
      );
    } finally {
      setUpdatingPassword(false);
    }
  };

  // DELETE ACCOUNT
  const handleDeleteAccount = async () => {
    if (!deletePassword.trim()) {
      setDeleteError("Please enter your password to continue.");
      return;
    }

    try {
      setDeleting(true);
      setDeleteError("");

      await deleteAccount(deletePassword);

      setDeletePassword("");
      onAccountDeleted();
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Unable to delete your account. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* PROFILE */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UserRound size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold">
              Profile & workspace
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Your AXION identity and workspace information.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-border bg-muted/30 p-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound size={22} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {user?.name || "AXION user"}
            </p>

            <p className="mt-1 truncate text-xs text-muted-foreground">
              {user?.email || "No email available"}
            </p>
          </div>

          <span className="ml-auto shrink-0 rounded-full bg-green-500/10 px-2.5 py-1 text-[9px] font-medium text-green-600">
            Connected
          </span>
        </div>

        <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">
          This information is retrieved from your authenticated AXION
          account.
        </p>
      </section>

      {/* SECURITY */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold">
              Security
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Manage access to your AXION account.
            </p>
          </div>
        </div>

        <div className="space-y-3">

          {/* PASSWORD MANAGEMENT */}
          <div className="flex items-center gap-3 rounded-xl border border-border p-4">
            <LockKeyhole
              size={17}
              className="text-muted-foreground"
            />

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium">
                Password management
              </p>

              <p className="mt-1 text-[10px] text-muted-foreground">
                Change your AXION account password.
              </p>
            </div>

            <button
              onClick={() => {
                resetPasswordForm();
                setPasswordUpdated(false);
                setShowPasswordDialog(true);
              }}
              className="shrink-0 rounded-lg border border-border px-3 py-2 text-[10px] font-medium transition hover:border-primary/40 hover:bg-accent"
            >
              Change password
            </button>
          </div>

          {passwordUpdated && (
            <p className="flex items-center gap-2 text-[10px] text-green-600">
              <CheckCircle2 size={13} />
              Your password has been updated successfully.
            </p>
          )}

          {/* ACTIVE SESSIONS */}
          <div className="flex items-center gap-3 rounded-xl border border-border p-4">
            <ShieldCheck
              size={17}
              className="text-muted-foreground"
            />

            <div className="flex-1">
              <p className="text-xs font-medium">
                Active sessions
              </p>

              <p className="mt-1 text-[10px] text-muted-foreground">
                Review devices and manage signed-in sessions.
              </p>
            </div>

            <span className="text-[9px] text-muted-foreground">
              Coming soon
            </span>
          </div>

        </div>
      </section>

      {/* PRIVACY AND DATA */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Database size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold">
              Privacy & data
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Understand and manage your stored information.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-muted/30 p-4">
          <div className="flex items-start gap-3">
            <Info
              size={16}
              className="mt-0.5 shrink-0 text-primary"
            />

            <div>
              <p className="text-xs font-semibold">
                Current storage
              </p>

              <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
                Your account and conversations are managed through
                AXION's backend. Interface preferences are maintained
                locally on your device.
              </p>
            </div>
          </div>
        </div>

        {/* EXPORT */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold">
              Export your data
            </p>

            <p className="mt-1 text-[10px] text-muted-foreground">
              Download your conversations and message history as JSON.
            </p>
          </div>

          <button
            onClick={handleExport}
            disabled={exporting || conversations.length === 0}
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium transition hover:border-primary/40 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            {exporting ? (
              <LoaderCircle size={14} className="animate-spin" />
            ) : (
              <Download size={14} />
            )}

            {exporting ? "Preparing..." : "Export data"}
          </button>
        </div>

        {exported && (
          <p className="mt-3 flex items-center gap-2 text-[10px] text-green-600">
            <CheckCircle2 size={13} />
            Your account data has been exported successfully.
          </p>
        )}

        {exportError && (
          <p className="mt-3 text-[10px] text-destructive">
            {exportError}
          </p>
        )}

        {/* DELETE ACCOUNT */}
        <div className="mt-6 border-t border-border pt-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-destructive">
                Delete account
              </p>

              <p className="mt-1 max-w-md text-[10px] leading-relaxed text-muted-foreground">
                Permanently delete your AXION account and associated
                server-side data.
              </p>
            </div>

            <button
              onClick={() => {
                setShowDeleteDialog(true);
                setDeleteError("");
              }}
              className="flex items-center gap-2 rounded-lg border border-destructive/30 px-3 py-2 text-xs font-medium text-destructive transition hover:bg-destructive/10"
            >
              <Trash2 size={14} />
              Delete account
            </button>
          </div>
        </div>
      </section>

      {/* CHANGE PASSWORD DIALOG */}
      {showPasswordDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">

            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <KeyRound size={19} />
                </div>

                <div>
                  <h2 className="text-sm font-semibold">
                    Change password
                  </h2>

                  <p className="mt-1 text-[10px] text-muted-foreground">
                    Update your AXION account credentials.
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowPasswordDialog(false);
                  resetPasswordForm();
                }}
                disabled={updatingPassword}
                className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground disabled:opacity-40"
                aria-label="Close password dialog"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleChangePassword}>
              <div className="space-y-4">

                {/* CURRENT PASSWORD */}
                <div>
                  <label
                    htmlFor="current-account-password"
                    className="mb-2 block text-xs font-medium"
                  >
                    Current password
                  </label>

                  <div className="relative">
                    <input
                      id="current-account-password"
                      type={showPasswords ? "text" : "password"}
                      value={currentPassword}
                      onChange={(event) => {
                        setCurrentPassword(event.target.value);
                        setPasswordError("");
                      }}
                      placeholder="Enter current password"
                      autoComplete="current-password"
                      disabled={updatingPassword}
                      className="h-11 w-full rounded-xl border border-border bg-background px-3 pr-11 text-xs outline-none transition focus:border-primary"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPasswords(!showPasswords)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
                      aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                    >
                      {showPasswords ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>
                  </div>
                </div>

                {/* NEW PASSWORD */}
                <div>
                  <label
                    htmlFor="new-account-password"
                    className="mb-2 block text-xs font-medium"
                  >
                    New password
                  </label>

                  <input
                    id="new-account-password"
                    type={showPasswords ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => {
                      setNewPassword(event.target.value);
                      setPasswordError("");
                    }}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    disabled={updatingPassword}
                    className="h-11 w-full rounded-xl border border-border bg-background px-3 text-xs outline-none transition focus:border-primary"
                  />

                  <p className="mt-2 text-[10px] text-muted-foreground">
                    Use at least 8 characters.
                  </p>
                </div>

                {/* CONFIRM PASSWORD */}
                <div>
                  <label
                    htmlFor="confirm-account-password"
                    className="mb-2 block text-xs font-medium"
                  >
                    Confirm new password
                  </label>

                  <input
                    id="confirm-account-password"
                    type={showPasswords ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setPasswordError("");
                    }}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    disabled={updatingPassword}
                    className="h-11 w-full rounded-xl border border-border bg-background px-3 text-xs outline-none transition focus:border-primary"
                  />
                </div>

              </div>

              {passwordError && (
                <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2.5 text-[10px] leading-relaxed text-destructive">
                  {passwordError}
                </p>
              )}

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordDialog(false);
                    resetPasswordForm();
                  }}
                  disabled={updatingPassword}
                  className="rounded-lg border border-border px-4 py-2.5 text-xs font-medium transition hover:bg-accent disabled:opacity-40"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    updatingPassword ||
                    !currentPassword ||
                    !newPassword ||
                    !confirmPassword
                  }
                  className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {updatingPassword && (
                    <LoaderCircle size={14} className="animate-spin" />
                  )}

                  {updatingPassword ? "Updating..." : "Update password"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {showDeleteDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">

            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                  <AlertTriangle size={19} />
                </div>

                <div>
                  <h2 className="text-sm font-semibold">
                    Delete your account?
                  </h2>

                  <p className="mt-1 text-[10px] text-muted-foreground">
                    This action cannot be undone.
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowDeleteDialog(false);
                  setDeletePassword("");
                  setDeleteError("");
                }}
                disabled={deleting}
                className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground disabled:opacity-40"
                aria-label="Close confirmation"
              >
                <X size={17} />
              </button>
            </div>

            <p className="mb-5 text-xs leading-relaxed text-muted-foreground">
              Your AXION account and associated server-side information
              will be permanently deleted. Enter your password to
              confirm this action.
            </p>

            <label
              htmlFor="delete-account-password"
              className="mb-2 block text-xs font-medium"
            >
              Account password
            </label>

            <input
              id="delete-account-password"
              type="password"
              value={deletePassword}
              onChange={(event) => {
                setDeletePassword(event.target.value);
                setDeleteError("");
              }}
              placeholder="Enter your password"
              disabled={deleting}
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-xs outline-none transition focus:border-primary"
            />

            {deleteError && (
              <p className="mt-2 text-[10px] text-destructive">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowDeleteDialog(false);
                  setDeletePassword("");
                  setDeleteError("");
                }}
                disabled={deleting}
                className="rounded-lg border border-border px-4 py-2.5 text-xs font-medium transition hover:bg-accent disabled:opacity-40"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteAccount}
                disabled={deleting || !deletePassword.trim()}
                className="flex items-center gap-2 rounded-lg bg-destructive px-4 py-2.5 text-xs font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {deleting && (
                  <LoaderCircle size={14} className="animate-spin" />
                )}

                {deleting ? "Deleting..." : "Permanently delete"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
