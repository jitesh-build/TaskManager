import { useAuth } from "../context/AuthContext";
import {
  useUpdateProfile,
  useDeleteAccount,
  useProfileStats,
} from "../hooks/useData";
import { useState, useEffect } from "react";
import { FaExclamationTriangle } from "react-icons/fa";
import { toast } from "react-hot-toast";
import ConfirmModal from "../components/ConfirmModal";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

function Profile() {
  const { user } = useAuth();
  const updateProfileMutation = useUpdateProfile();
  const deleteAccountMutation = useDeleteAccount();
  const { data: stats, isLoading: statsLoading, isError: statsError } = useProfileStats();

  // 2. Add State for the Modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    designation: "",
    role: "",
  });

  // const [formData, setFormData] = useState(() => ({
  //   name: user?.name || "",
  //   email: user?.email || "",
  //   mobile: (user as any)?.mobile || "",
  //   designation: user?.designation || "",
  //   role: user?.role || ""
  // }));

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        mobile: (user as any).mobile || "",
        designation: user.designation || "",
        role: user.role || "",
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    toast.promise(
      updateProfileMutation.mutateAsync({
        name: formData.name,
        mobile: formData.mobile,
        designation: formData.designation,
      }),
      {
        loading: "Saving changes...",
        success: "Profile updated successfully!",
        error: "Failed to update profile.",
      },
    );
  };

  // 3. Button Click Handler (Opens Modal)
  const handleDeleteClick = () => {
    setIsDeleteModalOpen(true);
  };

  // 4. Actual Delete Logic (Passed to Modal)
  const confirmDeleteAccount = () => {
    toast
      .promise(deleteAccountMutation.mutateAsync(), {
        loading: "Deleting account...",
        success: "Account deleted. Goodbye!",
        error: "Failed to delete account.",
      })
      .then(() => setIsDeleteModalOpen(false)); // Close modal on success
  };

  return (
  <>
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50 pt-24 pb-16 px-4 sm:px-8 lg:px-20">
      <div className="max-w-4xl mx-auto">
        {/* HEADER CARD */}
        <div className="relative bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-200/70 overflow-hidden mb-6">
          <div className="h-32 bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400" />
          <div className="px-8 pb-6 -mt-14 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="h-24 w-24 rounded-2xl bg-white shadow-lg ring-4 ring-white flex items-center justify-center text-3xl font-black bg-gradient-to-br from-indigo-500 to-cyan-500 text-white">
                {formData.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="pb-1">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-800">
                  {formData.name || "Your Profile"}
                </h1>
                <p className="text-sm text-slate-500">{formData.email}</p>
              </div>
            </div>
            <span className="self-start sm:self-auto px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold border border-blue-200 uppercase tracking-wider">
              {formData.role}
            </span>
          </div>
        </div>

        {/* MAIN CARD */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/60 border border-slate-200/70 text-slate-800">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* PERSONAL INFO */}
            <section>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-8 w-1.5 rounded-full bg-gradient-to-b from-indigo-500 to-cyan-500" />
                <h2 className="text-lg font-bold text-slate-800">Personal Information</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="name" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Username</label>
                  <input
                    type="text" id="name" value={formData.name} onChange={handleChange}
                    className="border border-slate-200 bg-slate-50/50 px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white outline-none transition-all"
                    placeholder="Your Name"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Email</label>
                  <input
                    type="email" id="email" value={formData.email} disabled
                    className="border border-slate-200 px-4 py-2.5 rounded-xl bg-slate-100 cursor-not-allowed text-slate-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label htmlFor="mobile" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Mobile No</label>
                  <input
                    type="tel" id="mobile" value={formData.mobile} onChange={handleChange}
                    className="border border-slate-200 bg-slate-50/50 px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white outline-none transition-all"
                    placeholder="+1 234 567 890"
                  />
                </div>
              </div>
            </section>

            {/* PROFESSIONAL INFO */}
            <section>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-8 w-1.5 rounded-full bg-gradient-to-b from-indigo-500 to-cyan-500" />
                <h2 className="text-lg font-bold text-slate-800">Professional Information</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="designation" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Designation</label>
                  <input
                    type="text" id="designation" value={formData.designation} disabled
                    className="border border-slate-200 px-4 py-2.5 rounded-xl bg-slate-100 cursor-not-allowed text-slate-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Role</label>
                  <input
                    type="text" value={formData.role} disabled
                    className="border border-slate-200 px-4 py-2.5 rounded-xl bg-slate-100 cursor-not-allowed text-slate-500"
                  />
                </div>
              </div>
            </section>

            {/* PERFORMANCE */}
            <section>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-8 w-1.5 rounded-full bg-gradient-to-b from-indigo-500 to-cyan-500" />
                <h2 className="text-lg font-bold text-slate-800">Performance</h2>
              </div>

              {statsLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="rounded-2xl border border-slate-200 p-4">
                      <Skeleton height={12} width={80} />
                      <Skeleton height={28} width={60} />
                    </div>
                  ))}
                </div>
              ) : statsError ? (
                <div className="flex items-center gap-3 text-red-700 text-sm bg-red-50 border border-red-200 rounded-2xl p-4">
                  <FaExclamationTriangle className="shrink-0" />
                  Couldn't load performance stats. Please refresh the page.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                      <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">Created</p>
                      <p className="text-2xl font-black text-emerald-900 mt-1">{stats?.totalCreated ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
                      <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wide">Assigned</p>
                      <p className="text-2xl font-black text-indigo-900 mt-1">{stats?.totalAssigned ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-red-100 bg-red-50/60 p-4">
                      <p className="text-xs font-semibold text-red-700 uppercase tracking-wide">Missed</p>
                      <p className="text-2xl font-black text-red-900 mt-1">{stats?.deadlinesMissed ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
                      <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide">In Progress</p>
                      <p className="text-2xl font-black text-orange-900 mt-1">{stats?.inProgress ?? 0}</p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-50 to-white p-5">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold text-slate-700">Performance Evaluation</p>
                      <p className={`text-2xl font-black ${
                        (stats?.performancePercent ?? 0) >= 70 ? "text-emerald-600"
                        : (stats?.performancePercent ?? 0) >= 40 ? "text-orange-500"
                        : "text-red-600"
                      }`}>
                        {stats?.performancePercent ?? 0}%
                      </p>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          (stats?.performancePercent ?? 0) >= 70 ? "bg-gradient-to-r from-emerald-400 to-emerald-600"
                          : (stats?.performancePercent ?? 0) >= 40 ? "bg-gradient-to-r from-orange-400 to-orange-500"
                          : "bg-gradient-to-r from-red-400 to-red-600"
                        }`}
                        style={{ width: `${stats?.performancePercent ?? 0}%` }}
                      />
                    </div>
                  </div>
                </>
              )}

              <p className="text-xs text-slate-400 mt-4">
                Based on tasks completed on or before their due date, out of total tasks assigned.
              </p>
            </section>

            {/* ACTION BUTTONS */}
            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateProfileMutation.isPending}
                className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 text-white font-bold hover:shadow-xl hover:shadow-blue-500/30 shadow-lg shadow-blue-500/20 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>

        {/* DANGER ZONE */}
        <div className="mt-6 rounded-3xl border border-red-200 bg-gradient-to-br from-red-50 to-rose-50 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <FaExclamationTriangle />
              </div>
              <div>
                <h3 className="text-red-700 font-bold text-base">Danger Zone</h3>
                <p className="text-red-600/80 text-sm mt-0.5">
                  Once you delete your account, there is no going back.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDeleteClick}
              disabled={deleteAccountMutation.isPending}
              className="px-6 py-2.5 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 shadow-md shadow-red-500/20 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDeleteAccount}
        title="Delete Account?"
        message="Are you sure you want to do this? This action cannot be undone. It will permanently delete your account and remove you from the network."
        confirmText="Yes, Delete Account"
        isDanger={true}
        isLoading={deleteAccountMutation.isPending}
      />
    </div>
  </>
);

}

export default Profile;
