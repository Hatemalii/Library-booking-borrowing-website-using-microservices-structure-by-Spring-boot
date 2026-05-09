import { useState } from "react";
import {
  AlertTriangle,
  BookPlus,
  Search,
  Loader2,
  Save,
  X,
  ShieldCheck,
  Users,
  BookOpen,
  Receipt,
  Check,
  Gavel,
  Clock,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { Book } from "../data/mockData";
import { motion, AnimatePresence } from "motion/react";

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function getDaysOverdue(dueDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  return Math.max(0, Math.ceil((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)));
}

// Mock ISBN lookup
async function lookupISBN(isbn: string): Promise<Partial<Book> | null> {
  await new Promise((r) => setTimeout(r, 1200));
  const mockData: Record<string, Partial<Book>> = {
    "9780061120084": {
      title: "To Kill a Mockingbird",
      author: "Harper Lee",
      genre: ["Literary Fiction", "Historical Fiction"],
      description: "The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it.",
      coverUrl: "https://images.unsplash.com/photo-1519304520401-239e2a56a1aa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&q=80",
    },
    "9780141028309": {
      title: "1984",
      author: "George Orwell",
      genre: ["Sci-Fi", "Dystopian"],
      description: "A chilling prophecy about the future that has become our present — surveillance, doublethink, and the annihilation of truth.",
      coverUrl: "https://images.unsplash.com/photo-1679329614246-f099ba78c6aa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&q=80",
    },
  };
  const cleaned = isbn.replace(/[-\s]/g, "");
  return mockData[cleaned] || null;
}

export function AdminPage() {
  const { currentUser, books, loans, users, fines, issueManualFine, addBook } = useApp();

  // Add Book State
  const [isbnQuery, setIsbnQuery] = useState("");
  const [isbnLoading, setIsbnLoading] = useState(false);
  const [isbnError, setIsbnError] = useState("");
  const [bookForm, setBookForm] = useState<Partial<Book>>({
    title: "",
    author: "",
    description: "",
    coverUrl: "",
    borrowStock: 3,
    purchaseStock: 5,
    purchasePrice: 14.99,
    isbn: "",
    genre: [],
  });
  const [genreInput, setGenreInput] = useState("");
  const [savedBook, setSavedBook] = useState(false);
  const [savingBook, setSavingBook] = useState(false);

  // Fine Modal State
  const [fineModal, setFineModal] = useState<{ userId: string; userName: string; loanId?: string } | null>(null);
  const [fineReason, setFineReason] = useState("");
  const [fineAmount, setFineAmount] = useState("5.00");
  const [fineIssued, setFineIssued] = useState(false);

  // Expanded rows
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  if (!currentUser || (currentUser.role !== "librarian" && currentUser.role !== "admin")) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#fdf5e6" }}>
        <div className="text-center">
          <ShieldCheck className="w-12 h-12 mx-auto mb-4 text-[#7a6a50]" />
          <p style={{ fontFamily: "var(--font-serif)", color: "#4a2c17" }}>Access Restricted</p>
          <p className="text-sm text-[#7a6a50] mt-2">Staff credentials required.</p>
        </div>
      </div>
    );
  }

  const overdueLoans = loans.filter((l) => l.status === "overdue");
  const totalFineCollected = fines
    .filter((f) => f.status === "paid")
    .reduce((acc, f) => acc + f.amount, 0);
  const totalPending = fines
    .filter((f) => f.status === "unpaid")
    .reduce((acc, f) => acc + f.amount, 0);

  const handleISBNLookup = async () => {
    if (!isbnQuery.trim()) return;
    setIsbnLoading(true);
    setIsbnError("");
    const result = await lookupISBN(isbnQuery);
    if (result) {
      setBookForm((prev) => ({ ...prev, ...result, isbn: isbnQuery }));
      if (result.genre) setGenreInput(result.genre.join(", "));
    } else {
      setIsbnError("No book found for this ISBN. Try: 9780061120084 or 9780141028309");
    }
    setIsbnLoading(false);
  };

  const handleSaveBook = async () => {
    if (!bookForm.title || !bookForm.author) return;
    setSavingBook(true);
    await new Promise((r) => setTimeout(r, 700));
    addBook({
      isbn: bookForm.isbn || "",
      title: bookForm.title || "",
      author: bookForm.author || "",
      genre: genreInput.split(",").map((g) => g.trim()).filter(Boolean),
      description: bookForm.description || "",
      coverUrl: bookForm.coverUrl || "https://images.unsplash.com/photo-1519304520401-239e2a56a1aa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&q=80",
      borrowStock: bookForm.borrowStock ?? 3,
      purchaseStock: bookForm.purchaseStock ?? 5,
      purchasePrice: bookForm.purchasePrice ?? 14.99,
    });
    setSavedBook(true);
    setSavingBook(false);
    setTimeout(() => {
      setSavedBook(false);
      setBookForm({ title: "", author: "", description: "", coverUrl: "", borrowStock: 3, purchaseStock: 5, purchasePrice: 14.99, isbn: "", genre: [] });
      setGenreInput("");
      setIsbnQuery("");
    }, 2000);
  };

  const handleIssueFine = () => {
    if (!fineModal || !fineReason || !fineAmount) return;
    issueManualFine(fineModal.userId, fineReason, parseFloat(fineAmount));
    setFineIssued(true);
    setTimeout(() => {
      setFineModal(null);
      setFineReason("");
      setFineAmount("5.00");
      setFineIssued(false);
    }, 1500);
  };

  const updateField = (key: keyof Book, value: string | number) => {
    setBookForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen" style={{ background: "#fdf5e6", fontFamily: "var(--font-sans)" }}>
      {/* Page Header */}
      <div
        className="border-b py-10 px-6"
        style={{
          background: "linear-gradient(135deg, #3d2209 0%, #4a2c17 100%)",
          borderColor: "rgba(238,198,125,0.2)",
        }}
      >
        <div className="h-px w-full mb-6" style={{ background: "linear-gradient(90deg, transparent, #eec67d 20%, #febe48 50%, #eec67d 80%, transparent)" }} />
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "rgba(254,190,72,0.15)", border: "1px solid rgba(254,190,72,0.3)" }}>
              <ShieldCheck className="w-6 h-6 text-[#febe48]" />
            </div>
            <div>
              <p className="text-[#eec67d]/60 text-xs uppercase tracking-[0.2em]">Staff Access</p>
              <h1 className="text-white" style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(22px,4vw,32px)", fontWeight: 600 }}>
                Control Room
              </h1>
            </div>
          </div>

          {/* Staff Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: AlertTriangle, value: overdueLoans.length, label: "Overdue Loans", color: "#c0392b" },
              { icon: Users, value: users.length, label: "Members", color: "#eec67d" },
              { icon: BookOpen, value: books.length, label: "Total Volumes", color: "#6aa193" },
              { icon: Receipt, value: `$${totalPending.toFixed(2)}`, label: "Pending Fines", color: "#febe48" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl p-4 border"
                style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(238,198,125,0.15)" }}
              >
                <s.icon className="w-5 h-5 mb-2" style={{ color: s.color }} />
                <p className="text-xl" style={{ color: s.color, fontFamily: "var(--font-serif)", fontWeight: 600 }}>{s.value}</p>
                <p className="text-[10px] text-[#fdf5e6]/40 uppercase tracking-wider">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left Column: Overdue Loans Table */}
        <div className="lg:col-span-3 space-y-6">
          <section>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(192,57,43,0.12)" }}>
                <AlertTriangle className="w-4 h-4 text-[#c0392b]" />
              </div>
              <div>
                <h2 style={{ fontFamily: "var(--font-serif)", color: "#4a2c17", fontSize: "20px" }}>Overdue Loans</h2>
                <p className="text-xs text-[#7a6a50]">{overdueLoans.length} patron{overdueLoans.length !== 1 ? "s" : ""} require attention</p>
              </div>
            </div>

            <div className="rounded-xl border overflow-hidden" style={{ borderColor: "rgba(110,80,40,0.12)" }}>
              {/* Table Header */}
              <div
                className="grid grid-cols-12 px-5 py-3 text-[10px] uppercase tracking-[0.1em] border-b"
                style={{ background: "linear-gradient(180deg, #f0e8d4, #e8dcc4)", borderColor: "rgba(110,80,40,0.15)", color: "#7a6a50" }}
              >
                <div className="col-span-3">Patron</div>
                <div className="col-span-4">Book</div>
                <div className="col-span-2">Due Date</div>
                <div className="col-span-1">Days</div>
                <div className="col-span-2 text-right">Action</div>
              </div>

              {overdueLoans.length === 0 ? (
                <div className="py-12 text-center" style={{ background: "#fdf5e6" }}>
                  <Check className="w-10 h-10 mx-auto mb-3 text-[#6aa193]" />
                  <p className="text-sm text-[#7a6a50]" style={{ fontFamily: "var(--font-serif)" }}>
                    All books returned on time. Excellent!
                  </p>
                </div>
              ) : (
                overdueLoans.map((loan, i) => {
                  const book = books.find((b) => b.id === loan.bookId);
                  const user = users.find((u) => u.id === loan.userId);
                  const daysOver = getDaysOverdue(loan.dueDate);
                  const isExpanded = expandedRow === loan.id;

                  return (
                    <div key={loan.id}>
                      <div
                        className="grid grid-cols-12 px-5 py-4 border-b last:border-b-0 items-center hover:bg-[#f9f2e4] transition-colors cursor-pointer"
                        style={{
                          borderColor: "rgba(110,80,40,0.07)",
                          background: i % 2 === 0 ? "rgba(255,240,240,0.5)" : "rgba(255,235,235,0.3)",
                        }}
                        onClick={() => setExpandedRow(isExpanded ? null : loan.id)}
                      >
                        {/* Patron */}
                        <div className="col-span-3">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0"
                              style={{ background: "linear-gradient(135deg, #6aa193, #4d7d70)" }}
                            >
                              {user?.name?.charAt(0) ?? "?"}
                            </div>
                            <span className="text-xs text-[#0e0d0b] truncate" style={{ fontFamily: "var(--font-serif)" }}>
                              {user?.name?.split(" ")[0] ?? "Unknown"}
                            </span>
                          </div>
                        </div>

                        {/* Book */}
                        <div className="col-span-4 pr-2">
                          <p className="text-xs text-[#0e0d0b] truncate">{book?.title ?? "—"}</p>
                          <p className="text-[10px] text-[#7a6a50]">{book?.author}</p>
                        </div>

                        {/* Due Date */}
                        <div className="col-span-2 text-xs text-[#7a6a50] flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(loan.dueDate)}
                        </div>

                        {/* Days Overdue */}
                        <div className="col-span-1">
                          <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: "rgba(192,57,43,0.12)", color: "#c0392b" }}>
                            {daysOver}d
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="col-span-2 flex items-center justify-end gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setFineModal({ userId: loan.userId, userName: user?.name ?? "Unknown", loanId: loan.id });
                              setFineReason(`Overdue Return — ${book?.title ?? "Book"} (${daysOver} days late)`);
                              setFineAmount((daysOver * 0.5).toFixed(2));
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-[10px] flex items-center gap-1 transition-all hover:shadow-md"
                            style={{ background: "#c0392b", color: "white" }}
                          >
                            <Gavel className="w-3 h-3" />
                            Fine
                          </button>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-[#7a6a50]" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[#7a6a50]" />
                          )}
                        </div>
                      </div>

                      {/* Expanded Row */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden border-b"
                            style={{ borderColor: "rgba(192,57,43,0.15)", background: "rgba(255,240,240,0.4)" }}
                          >
                            <div className="px-5 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                              <div>
                                <p className="text-[10px] text-[#7a6a50] uppercase tracking-wide mb-1">Full Name</p>
                                <p className="text-sm text-[#0e0d0b]">{user?.name}</p>
                              </div>
                              <div>
                                <p className="text-[10px] text-[#7a6a50] uppercase tracking-wide mb-1">Email</p>
                                <p className="text-sm text-[#0e0d0b]">{user?.email}</p>
                              </div>
                              <div>
                                <p className="text-[10px] text-[#7a6a50] uppercase tracking-wide mb-1">Borrowed</p>
                                <p className="text-sm text-[#0e0d0b]">{formatDate(loan.borrowedDate)}</p>
                              </div>
                              <div>
                                <p className="text-[10px] text-[#7a6a50] uppercase tracking-wide mb-1">Renewals</p>
                                <p className="text-sm text-[#0e0d0b]">{loan.renewCount} / 2</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* All Fines Summary */}
          <section>
            <h2 className="mb-4" style={{ fontFamily: "var(--font-serif)", color: "#4a2c17", fontSize: "20px" }}>
              All Outstanding Fines
            </h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="rounded-xl border p-4" style={{ borderColor: "rgba(110,80,40,0.12)", background: "#fdf5e6" }}>
                <p className="text-xs text-[#7a6a50] mb-1">Collected</p>
                <p className="text-xl text-[#6aa193]" style={{ fontFamily: "var(--font-serif)", fontWeight: 600 }}>
                  ${totalFineCollected.toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl border p-4" style={{ borderColor: "rgba(192,57,43,0.2)", background: "rgba(255,240,240,0.6)" }}>
                <p className="text-xs text-[#7a6a50] mb-1">Pending</p>
                <p className="text-xl text-[#c0392b]" style={{ fontFamily: "var(--font-serif)", fontWeight: 600 }}>
                  ${totalPending.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border overflow-hidden" style={{ borderColor: "rgba(110,80,40,0.12)" }}>
              {fines.filter((f) => f.status === "unpaid").length === 0 ? (
                <div className="py-8 text-center" style={{ background: "#fdf5e6" }}>
                  <p className="text-sm text-[#7a6a50]">No outstanding fines across all members.</p>
                </div>
              ) : (
                fines.filter((f) => f.status === "unpaid").slice(0, 5).map((fine, i) => {
                  const user = users.find((u) => u.id === fine.userId);
                  return (
                    <div
                      key={fine.id}
                      className="flex items-center justify-between px-5 py-3.5 border-b last:border-b-0"
                      style={{
                        borderColor: "rgba(110,80,40,0.07)",
                        background: i % 2 === 0 ? "rgba(255,240,240,0.4)" : "#fdf5e6",
                      }}
                    >
                      <div>
                        <p className="text-sm text-[#0e0d0b]">{fine.reason}</p>
                        <p className="text-xs text-[#7a6a50] mt-0.5">{user?.name} · {formatDate(fine.issuedDate)}</p>
                      </div>
                      <span className="text-sm font-semibold text-[#c0392b]">${fine.amount.toFixed(2)}</span>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Add New Book */}
        <div className="lg:col-span-2">
          <div
            className="rounded-2xl border overflow-hidden sticky top-20"
            style={{ borderColor: "rgba(110,80,40,0.15)", background: "#fdf5e6", boxShadow: "0 4px 24px rgba(74,44,23,0.08)" }}
          >
            {/* Card Header */}
            <div
              className="p-5 border-b"
              style={{ background: "linear-gradient(180deg, #f0e8d4, #fdf5e6)", borderColor: "rgba(110,80,40,0.12)" }}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(106,161,147,0.15)" }}>
                  <BookPlus className="w-4 h-4 text-[#6aa193]" />
                </div>
                <div>
                  <h2 style={{ fontFamily: "var(--font-serif)", color: "#4a2c17", fontSize: "18px" }}>Add New Volume</h2>
                  <p className="text-xs text-[#7a6a50]">Expand the collection</p>
                </div>
              </div>
            </div>

            <div className="p-5 space-y-4">
              {/* ISBN Auto-fill */}
              <div>
                <p className="text-xs text-[#7a6a50] uppercase tracking-[0.1em] mb-2 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full inline-block" style={{ background: "#febe48" }} />
                  Auto-fill by ISBN
                </p>
                <div
                  className="flex gap-2 p-1 rounded-xl border"
                  style={{ borderColor: "rgba(254,190,72,0.3)", background: "rgba(254,190,72,0.06)" }}
                >
                  <input
                    value={isbnQuery}
                    onChange={(e) => setIsbnQuery(e.target.value)}
                    placeholder="978-0-06-112008-4"
                    className="flex-1 bg-transparent outline-none text-sm px-2 text-[#0e0d0b] placeholder-[#a89070]"
                    onKeyDown={(e) => e.key === "Enter" && handleISBNLookup()}
                    style={{ fontFamily: "var(--font-sans)" }}
                  />
                  <button
                    onClick={handleISBNLookup}
                    disabled={isbnLoading}
                    className="px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-all"
                    style={{ background: "#febe48", color: "#0e0d0b" }}
                  >
                    {isbnLoading ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Search className="w-3 h-3" />
                    )}
                    Lookup
                  </button>
                </div>
                {isbnError && (
                  <p className="text-[11px] text-[#c0392b] mt-1.5">{isbnError}</p>
                )}
              </div>

              {/* Cover Preview */}
              {bookForm.coverUrl && (
                <div className="flex gap-3 items-start p-3 rounded-xl border" style={{ borderColor: "rgba(110,80,40,0.12)", background: "#f5ead4" }}>
                  <img
                    src={bookForm.coverUrl}
                    alt="Cover"
                    className="w-14 h-20 rounded-lg object-cover shadow-sm flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#0e0d0b] truncate" style={{ fontFamily: "var(--font-serif)" }}>{bookForm.title}</p>
                    <p className="text-[11px] text-[#7a6a50]">{bookForm.author}</p>
                    {bookForm.genre && bookForm.genre.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {bookForm.genre.slice(0, 2).map((g) => (
                          <span key={g} className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(106,161,147,0.15)", color: "#4d7d70" }}>
                            {g}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Form Fields */}
              {[
                { key: "title", label: "Title", placeholder: "Book title" },
                { key: "author", label: "Author", placeholder: "Author name" },
                { key: "coverUrl", label: "Cover URL", placeholder: "https://..." },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs text-[#7a6a50] mb-1.5 uppercase tracking-[0.08em]">{label}</label>
                  <input
                    value={(bookForm[key as keyof typeof bookForm] as string) ?? ""}
                    onChange={(e) => updateField(key as keyof Book, e.target.value)}
                    placeholder={placeholder}
                    className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none transition-all"
                    style={{
                      borderColor: "rgba(110,80,40,0.18)",
                      background: "#fdf5e6",
                      color: "#0e0d0b",
                      fontFamily: "var(--font-sans)",
                    }}
                  />
                </div>
              ))}

              {/* Description */}
              <div>
                <label className="block text-xs text-[#7a6a50] mb-1.5 uppercase tracking-[0.08em]">Description</label>
                <textarea
                  value={bookForm.description ?? ""}
                  onChange={(e) => updateField("description", e.target.value)}
                  rows={3}
                  placeholder="Brief synopsis..."
                  className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none transition-all resize-none"
                  style={{
                    borderColor: "rgba(110,80,40,0.18)",
                    background: "#fdf5e6",
                    color: "#0e0d0b",
                    fontFamily: "var(--font-sans)",
                  }}
                />
              </div>

              {/* Genres */}
              <div>
                <label className="block text-xs text-[#7a6a50] mb-1.5 uppercase tracking-[0.08em]">Genres (comma-separated)</label>
                <input
                  value={genreInput}
                  onChange={(e) => setGenreInput(e.target.value)}
                  placeholder="Fantasy, Adventure"
                  className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none"
                  style={{ borderColor: "rgba(110,80,40,0.18)", background: "#fdf5e6", color: "#0e0d0b", fontFamily: "var(--font-sans)" }}
                />
              </div>

              {/* Stock & Price */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { key: "borrowStock", label: "Borrow Stock" },
                  { key: "purchaseStock", label: "Purchase Stock" },
                  { key: "purchasePrice", label: "Price ($)" },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-[10px] text-[#7a6a50] mb-1.5 uppercase tracking-[0.08em]">{label}</label>
                    <input
                      type="number"
                      value={(bookForm[key as keyof typeof bookForm] as number) ?? ""}
                      onChange={(e) => updateField(key as keyof Book, parseFloat(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none text-center"
                      style={{ borderColor: "rgba(110,80,40,0.18)", background: "#fdf5e6", color: "#0e0d0b" }}
                    />
                  </div>
                ))}
              </div>

              {/* Save Button */}
              <button
                onClick={handleSaveBook}
                disabled={!bookForm.title || !bookForm.author || savingBook || savedBook}
                className="w-full py-3 rounded-xl flex items-center justify-center gap-2 text-sm transition-all disabled:opacity-50"
                style={{
                  background: savedBook
                    ? "linear-gradient(135deg, #6aa193, #4d7d70)"
                    : "linear-gradient(135deg, #4a2c17, #6b3d20)",
                  color: "#fdf5e6",
                  boxShadow: "0 4px 12px rgba(74,44,23,0.25)",
                }}
              >
                {savingBook ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : savedBook ? (
                  <><Check className="w-4 h-4" /> Book Added to Catalog!</>
                ) : (
                  <><Save className="w-4 h-4" /> Save to Library</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fine Modal */}
      <AnimatePresence>
        {fineModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(74,44,23,0.6)", backdropFilter: "blur(4px)" }}
            onClick={() => setFineModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl"
              style={{ background: "#fdf5e6", border: "1px solid rgba(238,198,125,0.25)" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="p-5 border-b flex items-center justify-between"
                style={{ background: "#f0e8d4", borderColor: "rgba(110,80,40,0.12)" }}
              >
                <div className="flex items-center gap-3">
                  <Gavel className="w-5 h-5 text-[#c0392b]" />
                  <div>
                    <p style={{ fontFamily: "var(--font-serif)", color: "#4a2c17", fontSize: "16px" }}>
                      Issue Manual Fine
                    </p>
                    <p className="text-xs text-[#7a6a50]">Patron: {fineModal.userName}</p>
                  </div>
                </div>
                <button onClick={() => setFineModal(null)} className="text-[#7a6a50] hover:text-[#4a2c17]">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-xs text-[#7a6a50] mb-1.5 uppercase tracking-[0.08em]">Reason</label>
                  <input
                    value={fineReason}
                    onChange={(e) => setFineReason(e.target.value)}
                    placeholder="Describe the reason for this fine..."
                    className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none"
                    style={{ borderColor: "rgba(110,80,40,0.18)", background: "#fdf5e6", color: "#0e0d0b", fontFamily: "var(--font-sans)" }}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#7a6a50] mb-1.5 uppercase tracking-[0.08em]">Amount ($)</label>
                  <input
                    type="number"
                    value={fineAmount}
                    onChange={(e) => setFineAmount(e.target.value)}
                    step="0.50"
                    min="0.50"
                    className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none"
                    style={{ borderColor: "rgba(110,80,40,0.18)", background: "#fdf5e6", color: "#0e0d0b" }}
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setFineModal(null)}
                    className="flex-1 py-2.5 rounded-lg text-sm border transition-all hover:bg-[#f0e8d4]"
                    style={{ borderColor: "rgba(110,80,40,0.2)", color: "#4a2c17" }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleIssueFine}
                    disabled={fineIssued}
                    className="flex-1 py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 transition-all"
                    style={{ background: fineIssued ? "#6aa193" : "#c0392b", color: "white" }}
                  >
                    {fineIssued ? (
                      <><Check className="w-4 h-4" /> Fine Issued!</>
                    ) : (
                      <><Gavel className="w-4 h-4" /> Issue Fine</>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
