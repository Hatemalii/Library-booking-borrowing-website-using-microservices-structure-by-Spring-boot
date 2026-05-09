import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  FileText,
  Receipt,
  TrendingDown,
  Clock,
  BookOpen,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { motion, AnimatePresence } from "motion/react";

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function FinesPage() {
  const { currentUser, fines, loans, books, payFine } = useApp();
  const [payingId, setPayingId] = useState<string | null>(null);
  const [paidIds, setPaidIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "unpaid" | "paid">("all");

  if (!currentUser) return null;

  const myFines = fines.filter((f) => f.userId === currentUser.id);
  const unpaidFines = myFines.filter((f) => f.status === "unpaid");
  const paidFines = myFines.filter((f) => f.status === "paid");
  const totalUnpaid = unpaidFines.reduce((acc, f) => acc + f.amount, 0);

  const myLoans = loans.filter((l) => l.userId === currentUser.id);

  const filteredFines = myFines.filter((f) => {
    if (activeTab === "unpaid") return f.status === "unpaid";
    if (activeTab === "paid") return f.status === "paid";
    return true;
  });

  const handlePay = async (fineId: string) => {
    setPayingId(fineId);
    await new Promise((r) => setTimeout(r, 900));
    payFine(fineId);
    setPaidIds((prev) => [...prev, fineId]);
    setPayingId(null);
  };

  const getLoanBook = (loanId?: string) => {
    if (!loanId) return null;
    const loan = loans.find((l) => l.id === loanId);
    if (!loan) return null;
    return books.find((b) => b.id === loan.bookId) || null;
  };

  return (
    <div className="min-h-screen" style={{ background: "#fdf5e6", fontFamily: "var(--font-sans)" }}>
      {/* Page Header */}
      <div
        className="border-b py-10 px-6"
        style={{
          background: "linear-gradient(180deg, #f0e8d4 0%, #fdf5e6 100%)",
          borderColor: "rgba(110,80,40,0.15)",
        }}
      >
        <div className="max-w-5xl mx-auto">
          <p className="text-xs text-[#7a6a50] uppercase tracking-[0.2em] mb-2">Account</p>
          <h1
            className="text-[#4a2c17] mb-2"
            style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(24px,4vw,34px)", fontWeight: 600 }}
          >
            Fines & History
          </h1>
          <p className="text-sm text-[#7a6a50]">
            Track your borrowing record and outstanding account obligations.
          </p>

          {/* Stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            {[
              { icon: FileText, label: "Total Fines", value: myFines.length, color: "#4a2c17" },
              { icon: AlertCircle, label: "Unpaid", value: unpaidFines.length, color: "#c0392b" },
              { icon: CheckCircle2, label: "Paid", value: paidFines.length, color: "#6aa193" },
              {
                icon: TrendingDown,
                label: "Amount Due",
                value: `$${totalUnpaid.toFixed(2)}`,
                color: totalUnpaid > 0 ? "#c0392b" : "#6aa193",
              },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl border p-4"
                style={{ borderColor: "rgba(110,80,40,0.12)", background: "#fdf5e6" }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center mb-2"
                  style={{ background: `${s.color}15` }}
                >
                  <s.icon className="w-4 h-4" style={{ color: s.color }} />
                </div>
                <p
                  className="mb-0.5"
                  style={{ fontFamily: "var(--font-serif)", fontSize: "20px", color: s.color, fontWeight: 600 }}
                >
                  {s.value}
                </p>
                <p className="text-xs text-[#7a6a50] uppercase tracking-wider">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* Pay All Banner */}
        {totalUnpaid > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border-2 p-5 flex items-center justify-between gap-4"
            style={{
              background: "linear-gradient(135deg, #fff5f5, #ffe8e8)",
              borderColor: "#c0392b",
              boxShadow: "0 4px 16px rgba(192,57,43,0.1)",
            }}
          >
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(192,57,43,0.12)" }}
              >
                <Receipt className="w-6 h-6 text-[#c0392b]" />
              </div>
              <div>
                <p style={{ fontFamily: "var(--font-serif)", color: "#7f1d1d", fontSize: "16px" }}>
                  ${totalUnpaid.toFixed(2)} Outstanding
                </p>
                <p className="text-sm text-[#991b1b] mt-0.5">
                  {unpaidFines.length} unpaid fine{unpaidFines.length > 1 ? "s" : ""} on your account.
                </p>
              </div>
            </div>
            <button
              onClick={() => unpaidFines.forEach((f) => handlePay(f.id))}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm transition-all hover:shadow-md flex-shrink-0"
              style={{ background: "#c0392b", color: "white" }}
            >
              <CreditCard className="w-4 h-4" />
              Clear All Fines
            </button>
          </motion.div>
        )}

        {/* Fines Table */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 style={{ fontFamily: "var(--font-serif)", color: "#4a2c17", fontSize: "20px" }}>
              Fine Records
            </h2>
            {/* Tab Filters */}
            <div className="flex rounded-lg overflow-hidden border" style={{ borderColor: "rgba(110,80,40,0.15)" }}>
              {(["all", "unpaid", "paid"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="px-4 py-1.5 text-xs capitalize transition-all"
                  style={{
                    background: activeTab === tab ? "#4a2c17" : "#f5ead4",
                    color: activeTab === tab ? "#fdf5e6" : "#7a6a50",
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div
            className="rounded-xl border overflow-hidden"
            style={{ borderColor: "rgba(110,80,40,0.12)" }}
          >
            {/* Table Header */}
            <div
              className="grid grid-cols-12 px-5 py-3 text-[10px] uppercase tracking-[0.12em] border-b"
              style={{
                background: "linear-gradient(180deg, #f0e8d4, #e8dcc4)",
                borderColor: "rgba(110,80,40,0.15)",
                color: "#7a6a50",
              }}
            >
              <div className="col-span-1">ID</div>
              <div className="col-span-4">Reason</div>
              <div className="col-span-2">Issued</div>
              <div className="col-span-2">Amount</div>
              <div className="col-span-1">Status</div>
              <div className="col-span-2 text-right">Action</div>
            </div>

            <AnimatePresence>
              {filteredFines.length === 0 ? (
                <div className="py-12 text-center" style={{ background: "#fdf5e6" }}>
                  <CheckCircle2 className="w-10 h-10 mx-auto mb-3 text-[#6aa193]" />
                  <p className="text-sm text-[#7a6a50]" style={{ fontFamily: "var(--font-serif)" }}>
                    No {activeTab === "all" ? "" : activeTab} fines on record.
                  </p>
                </div>
              ) : (
                filteredFines.map((fine, i) => {
                  const isPaying = payingId === fine.id;
                  const justPaid = paidIds.includes(fine.id) || fine.status === "paid";

                  return (
                    <motion.div
                      key={fine.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, height: 0 }}
                      className="grid grid-cols-12 px-5 py-4 border-b last:border-b-0 items-center hover:bg-[#f9f2e4] transition-colors"
                      style={{
                        borderColor: "rgba(110,80,40,0.07)",
                        background:
                          !justPaid && fine.status === "unpaid"
                            ? i % 2 === 0
                              ? "rgba(255,240,240,0.6)"
                              : "rgba(255,235,235,0.5)"
                            : i % 2 === 0
                            ? "#fdf5e6"
                            : "#fdf0d8",
                      }}
                    >
                      {/* ID */}
                      <div className="col-span-1">
                        <span
                          className="text-[11px] px-2 py-0.5 rounded"
                          style={{ background: "#f0e8d4", color: "#7a6a50", fontFamily: "monospace" }}
                        >
                          {fine.id.toUpperCase()}
                        </span>
                      </div>

                      {/* Reason */}
                      <div className="col-span-4 pr-4">
                        <p className="text-sm text-[#0e0d0b] leading-snug">{fine.reason}</p>
                        {fine.loanId && (
                          <p className="text-[10px] text-[#7a6a50] mt-0.5 flex items-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            Loan #{fine.loanId.toUpperCase()}
                          </p>
                        )}
                      </div>

                      {/* Issued */}
                      <div className="col-span-2">
                        <p className="text-xs text-[#7a6a50] flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(fine.issuedDate)}
                        </p>
                        {fine.paidDate && (
                          <p className="text-[10px] text-[#6aa193] mt-0.5">
                            Paid {formatDate(fine.paidDate)}
                          </p>
                        )}
                      </div>

                      {/* Amount */}
                      <div className="col-span-2">
                        <span
                          className="text-sm font-semibold"
                          style={{ color: justPaid ? "#4d7d70" : fine.status === "unpaid" ? "#c0392b" : "#4d7d70" }}
                        >
                          ${fine.amount.toFixed(2)}
                        </span>
                      </div>

                      {/* Status */}
                      <div className="col-span-1">
                        <span
                          className="text-[10px] px-2 py-0.5 rounded-full border"
                          style={{
                            background: justPaid || fine.status === "paid" ? "rgba(106,161,147,0.12)" : "rgba(192,57,43,0.1)",
                            color: justPaid || fine.status === "paid" ? "#4d7d70" : "#c0392b",
                            borderColor: justPaid || fine.status === "paid" ? "rgba(106,161,147,0.3)" : "rgba(192,57,43,0.3)",
                          }}
                        >
                          {justPaid || fine.status === "paid" ? "Paid" : "Unpaid"}
                        </span>
                      </div>

                      {/* Action */}
                      <div className="col-span-2 text-right">
                        {fine.status === "unpaid" && !paidIds.includes(fine.id) && (
                          <button
                            onClick={() => handlePay(fine.id)}
                            disabled={isPaying}
                            className="px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 ml-auto transition-all hover:shadow-md disabled:opacity-60"
                            style={{ background: "#c0392b", color: "white" }}
                          >
                            {isPaying ? (
                              <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            ) : (
                              <CreditCard className="w-3 h-3" />
                            )}
                            {isPaying ? "Processing…" : "Pay Fine"}
                          </button>
                        )}
                        {(fine.status === "paid" || paidIds.includes(fine.id)) && (
                          <span className="text-xs text-[#4d7d70] flex items-center gap-1 justify-end">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Settled
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Loan History Section */}
        <section>
          <h2 className="mb-4" style={{ fontFamily: "var(--font-serif)", color: "#4a2c17", fontSize: "20px" }}>
            Borrowing History
          </h2>
          <div className="rounded-xl border overflow-hidden" style={{ borderColor: "rgba(110,80,40,0.12)" }}>
            <div
              className="grid grid-cols-12 px-5 py-3 text-[10px] uppercase tracking-[0.12em] border-b"
              style={{ background: "linear-gradient(180deg, #f0e8d4, #e8dcc4)", borderColor: "rgba(110,80,40,0.15)", color: "#7a6a50" }}
            >
              <div className="col-span-5">Book</div>
              <div className="col-span-2">Borrowed</div>
              <div className="col-span-2">Due</div>
              <div className="col-span-2">Returned</div>
              <div className="col-span-1">Status</div>
            </div>

            {myLoans.length === 0 ? (
              <div className="py-10 text-center" style={{ background: "#fdf5e6" }}>
                <p className="text-sm text-[#7a6a50]">No borrowing history yet.</p>
              </div>
            ) : (
              myLoans.map((loan, i) => {
                const book = books.find((b) => b.id === loan.bookId);
                return (
                  <div
                    key={loan.id}
                    className="grid grid-cols-12 px-5 py-4 border-b last:border-b-0 items-center hover:bg-[#f9f2e4] transition-colors"
                    style={{
                      borderColor: "rgba(110,80,40,0.07)",
                      background: i % 2 === 0 ? "#fdf5e6" : "#fdf0d8",
                    }}
                  >
                    <div className="col-span-5 flex items-center gap-3 pr-4">
                      {book && (
                        <img src={book.coverUrl} alt={book.title} className="w-8 h-11 object-cover rounded shadow-sm flex-shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm text-[#0e0d0b] truncate" style={{ fontFamily: "var(--font-serif)" }}>
                          {book?.title ?? "Unknown Book"}
                        </p>
                        <p className="text-[10px] text-[#7a6a50]">{book?.author}</p>
                      </div>
                    </div>
                    <div className="col-span-2 text-xs text-[#7a6a50]">{formatDate(loan.borrowedDate)}</div>
                    <div className="col-span-2 text-xs text-[#7a6a50]">{formatDate(loan.dueDate)}</div>
                    <div className="col-span-2 text-xs text-[#7a6a50]">
                      {loan.returnedDate ? formatDate(loan.returnedDate) : "—"}
                    </div>
                    <div className="col-span-1">
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full"
                        style={{
                          background:
                            loan.status === "returned"
                              ? "rgba(106,161,147,0.12)"
                              : loan.status === "overdue"
                              ? "rgba(192,57,43,0.1)"
                              : "rgba(254,190,72,0.15)",
                          color:
                            loan.status === "returned"
                              ? "#4d7d70"
                              : loan.status === "overdue"
                              ? "#c0392b"
                              : "#8b6520",
                        }}
                      >
                        {loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
