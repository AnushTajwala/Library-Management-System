import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  getDashboardMembers,
  deleteDashboardMember,
} from "../../service/Auth Operations/DashboardOperations";
import { TableSkeleton } from "../common/LoadingSkeleton";
import EmptyState from "../common/EmptyState";
import ConfirmationModal from "../common/ConfirmationModal";
import {
  Users,
  Search,
  Filter,
  Shield,
  Mail,
  UserMinus,
  Trash2,
  X,
  Hash,
  BookOpen,
  Loader2,
} from "lucide-react";

const AdminMembers = () => {
  const { token } = useSelector((state) => state.user);
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  // Remove Member modal & confirmation state
  const [isRemoveModalOpen, setIsRemoveModalOpen] = useState(false);
  const [borrowerOptions, setBorrowerOptions] = useState([]);
  const [isLoadingBorrowers, setIsLoadingBorrowers] = useState(false);
  const [modalSearchQuery, setModalSearchQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchMembers();
  }, [roleFilter]);

  const fetchMembers = async () => {
    setIsLoading(true);
    const params = {};
    if (roleFilter !== "All") params.role = roleFilter;
    if (searchQuery.trim()) params.search = searchQuery.trim();

    const data = await getDashboardMembers(token, params);
    setMembers(data || []);
    setIsLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMembers();
  };

  const openRemoveModal = async () => {
    setIsRemoveModalOpen(true);
    setModalSearchQuery("");
    setSelectedMember(null);
    setIsLoadingBorrowers(true);
    try {
      const borrowers = await getDashboardMembers(token, { role: "Borrower" });
      setBorrowerOptions(borrowers || []);
    } finally {
      setIsLoadingBorrowers(false);
    }
  };

  const closeRemoveModal = () => {
    if (isDeleting) return;
    setIsRemoveModalOpen(false);
    setSelectedMember(null);
    setModalSearchQuery("");
  };

  const handleConfirmDelete = async () => {
    if (!selectedMember) return;
    setIsDeleting(true);
    try {
      const res = await deleteDashboardMember(selectedMember._id, token);
      if (res?.success) {
        setSelectedMember(null);
        setIsRemoveModalOpen(false);
        setModalSearchQuery("");
        await fetchMembers();
      }
    } catch {
      // Error notification already handled by deleteDashboardMember
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredMembers = members.filter((m) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return m.username?.toLowerCase().includes(q) || m.email?.toLowerCase().includes(q);
  });

  const filteredBorrowers = borrowerOptions.filter((b) => {
    if (!modalSearchQuery.trim()) return true;
    const q = modalSearchQuery.trim().toLowerCase();
    return (
      b.username?.toLowerCase().includes(q) ||
      b.email?.toLowerCase().includes(q) ||
      b._id?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif font-black text-2xl text-[#172033]">
            Member Directory ({filteredMembers.length})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Registered reader profiles, borrowing frequencies, and active lending status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="text-xs font-semibold text-[#172033] px-3 py-1.5 rounded-lg bg-[#FAF7F0] border border-[#E5DEC9]">
            Total Readers:{" "}
            <strong>{members.filter((m) => m.role === "Borrower").length}</strong>
          </div>

          <button
            type="button"
            onClick={openRemoveModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6E2638] hover:bg-[#991B1B] text-[#FFFDF9] text-xs font-bold shadow-sm transition-all"
          >
            <UserMinus className="w-4 h-4 text-[#C9A227]" />
            Remove Member
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl p-4 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <form onSubmit={handleSearch} className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by member name or email..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-xs text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50"
          />
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <Filter className="w-4 h-4 text-[#64748B]" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-xs font-semibold text-[#172033] focus:outline-none"
          >
            <option value="All">Role: All Members</option>
            <option value="Borrower">Borrowers Only</option>
            <option value="Librarian">Librarians Only</option>
          </select>
        </div>
      </div>

      {/* Members Data Table */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : filteredMembers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs modern-table">
              <thead className="bg-[#FAF7F0] border-b border-[#EFE9DC] text-[#172033]">
                <tr>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">Member</th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">Role</th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">
                    Total Borrowed
                  </th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">
                    Currently Issued
                  </th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">
                    Overdue Loans
                  </th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">
                    Member Since
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DC]">
                {filteredMembers.map((m) => (
                  <tr key={m._id} className="hover:bg-[#FAF7F0] transition-colors">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#172033] text-[#C9A227] flex items-center justify-center font-serif font-bold text-sm shrink-0">
                          {m.username?.charAt(0) || "U"}
                        </div>
                        <div>
                          <div className="font-bold text-[#172033]">{m.username}</div>
                          <div className="text-[11px] text-[#64748B] flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {m.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          m.role === "Librarian"
                            ? "bg-[#C9A227]/15 text-[#917114] border border-[#C9A227]/30"
                            : "bg-[#F2F5FA] text-[#172033] border border-[#C5D3E7]"
                        }`}
                      >
                        <Shield className="w-3 h-3" />
                        {m.role}
                      </span>
                    </td>

                    <td className="py-3 font-mono font-semibold text-[#172033]">
                      {m.totalBorrowed || 0} books
                    </td>

                    <td className="py-3">
                      <span
                        className={`font-mono font-bold ${
                          m.currentlyIssued > 0 ? "text-[#6E2638]" : "text-[#64748B]"
                        }`}
                      >
                        {m.currentlyIssued || 0} active
                      </span>
                    </td>

                    <td className="py-3">
                      {m.overdueLoans > 0 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FDF2F4] text-[#991B1B] border border-[#F2ADB7]">
                          {m.overdueLoans} Overdue
                        </span>
                      ) : (
                        <span className="text-[#2F6B4F] font-semibold text-[11px]">
                          None
                        </span>
                      )}
                    </td>

                    <td className="py-3 text-[#64748B]">
                      {m.createdAt
                        ? new Date(m.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No Members Found"
            message="No library users match your search query or role filter."
          />
        )}
      </div>

      {/* Searchable Member Selection Modal */}
      {isRemoveModalOpen && (
        <div
          className="fixed inset-0 z-40 overflow-y-auto bg-[#172033]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeRemoveModal}
        >
          <div
            className="relative bg-[#FFFDF9] border border-[#E5DEC9] rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-[#172033] px-6 py-4 border-b-2 border-[#C9A227] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#C9A227]/15 border border-[#C9A227]/40 flex items-center justify-center text-[#C9A227]">
                  <UserMinus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#FFFDF9]">
                    Remove Library Member
                  </h3>
                  <p className="text-[11px] text-[#C5D3E7]">
                    Select a registered borrower account to permanently delete from the system.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeRemoveModal}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#C5D3E7] hover:text-[#FFFDF9] hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Bar */}
            <div className="p-4 bg-[#FAF7F0] border-b border-[#EFE9DC]">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={modalSearchQuery}
                  onChange={(e) => setModalSearchQuery(e.target.value)}
                  placeholder="Search borrower by full name, email address, or user ID..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5DEC9] bg-[#FFFDF9] text-xs text-[#172033] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
                />
              </div>
              <p className="text-[11px] text-[#64748B] mt-2">
                Showing {filteredBorrowers.length} of {borrowerOptions.length} registered{" "}
                {borrowerOptions.length === 1 ? "borrower" : "borrowers"}. Librarian accounts are protected.
              </p>
            </div>

            {/* Borrower List */}
            <div className="max-h-80 overflow-y-auto divide-y divide-[#EFE9DC]">
              {isLoadingBorrowers ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-[#64748B]">
                  <Loader2 className="w-5 h-5 animate-spin text-[#C9A227]" />
                  <span>Loading registered borrowers...</span>
                </div>
              ) : filteredBorrowers.length > 0 ? (
                filteredBorrowers.map((borrower) => (
                  <div
                    key={borrower._id}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF7F0] transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#172033] text-[#C9A227] flex items-center justify-center font-serif font-bold text-sm shrink-0">
                        {borrower.username?.charAt(0) || "U"}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#172033] truncate">
                            {borrower.username}
                          </span>
                          {borrower.currentlyIssued > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FDF2F4] text-[#6E2638] border border-[#F8D1D7]">
                              <BookOpen className="w-2.5 h-2.5" />
                              {borrower.currentlyIssued} active{" "}
                              {borrower.currentlyIssued === 1 ? "loan" : "loans"}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#64748B] flex items-center gap-1.5 truncate">
                          <Mail className="w-3 h-3 shrink-0" />
                          <span className="truncate">{borrower.email}</span>
                        </div>
                        <div className="text-[11px] font-mono text-[#64748B] flex items-center gap-1.5">
                          <Hash className="w-3 h-3 shrink-0 text-[#C9A227]" />
                          <span className="truncate">ID: {borrower._id}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedMember(borrower)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#F2ADB7] bg-[#FDF2F4] hover:bg-[#991B1B] text-[#991B1B] hover:text-[#FFFDF9] text-xs font-bold transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Select
                    </button>
                  </div>
                ))
              ) : (
                <div className="py-10 px-6 text-center text-xs text-[#64748B]">
                  {borrowerOptions.length === 0
                    ? "There are currently no registered borrower accounts."
                    : "No borrower accounts match your search query."}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-[#FAF7F0] border-t border-[#EFE9DC] flex justify-end">
              <button
                type="button"
                onClick={closeRemoveModal}
                className="px-4 py-2 rounded-lg border border-[#E5DEC9] bg-[#FFFDF9] hover:bg-[#EFE9DC]/50 text-xs font-semibold text-[#172033] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Deletion Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(selectedMember)}
        onClose={() => !isDeleting && setSelectedMember(null)}
        onConfirm={handleConfirmDelete}
        title="Permanently Delete Member"
        message="Are you sure you want to permanently delete this member? This action cannot be undone."
        confirmText="Permanently Delete"
        cancelText="Cancel"
        type="danger"
        isLoading={isDeleting}
      >
        {selectedMember && (
          <div className="bg-[#FAF7F0] border border-[#E5DEC9] rounded-xl p-3.5 text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748B] font-medium">Member Name</span>
              <span className="font-bold text-[#172033]">{selectedMember.username}</span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[#EFE9DC] pt-1.5">
              <span className="text-[#64748B] font-medium">Email Address</span>
              <span className="font-semibold text-[#172033] break-all">
                {selectedMember.email}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[#EFE9DC] pt-1.5">
              <span className="text-[#64748B] font-medium">User ID</span>
              <span className="font-mono text-[11px] text-[#64748B]">
                {selectedMember._id}
              </span>
            </div>
            {selectedMember.currentlyIssued > 0 && (
              <div className="mt-2 pt-2 border-t border-[#EFE9DC] text-[11px] text-[#991B1B] font-medium">
                Note: This member has {selectedMember.currentlyIssued} active{" "}
                {selectedMember.currentlyIssued === 1 ? "loan" : "loans"}. Confirming
                will clear their borrowing records and restore book availability.
              </div>
            )}
          </div>
        )}
      </ConfirmationModal>
    </div>
  );
};

export default AdminMembers;
