import { useState } from "react";
import { Link } from "react-router";
import {
  AlertTriangle,
  BookOpen,
  Clock,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  TrendingUp,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { motion } from "motion/react";

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getDaysLeft(dueDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function DashboardPage() {
  const { currentUser, books, loans, fines, purchases, returnBook, renewBook, payFine } = useApp();
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [returnedConfirm, setReturnedConfirm] = useState<string | null>(null);

  if (!currentUser) return null;

  const uid = String(currentUser.id);
  const activeLoans = loans.filter(
    (l) => l.userId === uid && (l.status === "active" || l.status === "overdue")
  );
  const unpaidFines = fines.filter((f) => f.userId === uid && f.status === "unpaid");
  const totalFineAmount = unpaidFines.reduce((acc, f) => acc + f.amount, 0);
  const myPurchases = purchases.filter((p) => p.userId === uid);

  const itemsPerView = 2;
  const maxIndex = Math.max(0, activeLoans.length - itemsPerView);

  const handleReturn = async (loanId: string) => {
    await returnBook(loanId);
    setReturnedConfirm(loanId);
    setTimeout(() => setReturnedConfirm(null), 2000);
  };

  const greetingHour = new Date().getHours();
  const greeting =
    greetingHour < 12 ? "Good morning" : greetingHour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="min-h-screen" style={{ background: "#fdf5e6", fontFamily: "var(--font-sans)" }}>
      {/* Hero / Stats Header */}
      <div
        className="relative overflow-hidden"
        style={{
          background: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E"), linear-gradient(135deg, #3d2209 0%, #4a2c17 40%, #5c3820 70%, #4a2c17 100%)`,
        }}
      >
        {/* Brass trim line */}
        <div className="h-0.5 w-full" style={{ background: "linear-gradient(90deg, transparent, #eec67d 20%, #febe48 50%, #eec67d 80%, transparent)" }} />

        <div className="max-w-7xl mx-auto px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-[#eec67d]/70 text-sm uppercase tracking-[0.2em] mb-2">{greeting}</p>
            <h1
              className="text-white mb-1"
              style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(24px, 4vw, 36px)", fontWeight: 600 }}
            >
              Welcome back, {currentUser.name.split(" ")[0]}.
            </h1>
            <p className="text-[#fdf5e6]/50 text-sm">
              Welcome to Arcadia Library
            </p>
          </motion.div>

          {/* Quick Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            {[
              {
                icon: BookOpen,
                value: activeLoans.length,
                label: "Active Loans",
                color: "#6aa193",
              },
              {
                icon: AlertTriangle,
                value: activeLoans.filter((l) => l.status === "overdue").length,
                label: "Overdue",
                color: "#c0392b",
              },
              {
                icon: ShoppingBag,
                value: myPurchases.length,
                label: "Purchased",
                color: "#eec67d",
              },
              {
                icon: TrendingUp,
                value: `$${totalFineAmount.toFixed(2)}`,
                label: "Outstanding Fines",
                color: totalFineAmount > 0 ? "#c0392b" : "#6aa193",
              },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-xl p-4 border"
                style={{
                  background: "rgba(255,255,255,0.07)",
                  borderColor: "rgba(238,198,125,0.15)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                  style={{ background: `${stat.color}25` }}
                >
                  <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
                </div>
                <p
                  className="text-2xl mb-1"
                  style={{ color: stat.color, fontFamily: "var(--font-serif)", fontWeight: 600 }}
                >
                  {stat.value}
                </p>
                <p className="text-xs text-[#fdf5e6]/50 uppercase tracking-wider">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
        {/* Bottom wavy edge */}
        <div className="h-8" style={{ background: "linear-gradient(180deg, transparent, #fdf5e6)" }} />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6 space-y-10">
        {/* Unpaid Fines Alert */}
        {unpaidFines.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-xl p-5 border-2 flex items-start justify-between gap-4"
            style={{
              background: "linear-gradient(135deg, #fff0f0, #ffe8e8)",
              borderColor: "#c0392b",
              boxShadow: "0 4px 20px rgba(192,57,43,0.12)",
            }}
          >
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "#c0392b15" }}>
                <AlertTriangle className="w-5 h-5 text-[#c0392b]" />
              </div>
              <div>
                <h3 style={{ fontFamily: "var(--font-serif)", color: "#7f1d1d", fontSize: "16px" }}>
                  Outstanding Fines Detected
                </h3>
                <p className="text-sm text-[#991b1b] mt-1">
                  You have {unpaidFines.length} unpaid fine{unpaidFines.length > 1 ? "s" : ""} totalling{" "}
                  <strong>${totalFineAmount.toFixed(2)}</strong>. Please settle them to continue borrowing.
                </p>
              </div>
            </div>
            <Link
              to="/fines"
              className="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md"
              style={{ background: "#c0392b", color: "white" }}
            >
              <CreditCard className="w-4 h-4 inline mr-2" />
              Pay Now
            </Link>
          </motion.div>
        )}

        {/* Active Loans Carousel */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 style={{ fontFamily: "var(--font-serif)", color: "#4a2c17", fontSize: "22px" }}>
                Currently Borrowed
              </h2>
              <p className="text-sm text-[#7a6a50]">{activeLoans.length} book{activeLoans.length !== 1 ? "s" : ""} on loan</p>
            </div>
            {activeLoans.length > itemsPerView && (
              <div className="flex gap-2">
                <button
                  onClick={() => setCarouselIndex(Math.max(0, carouselIndex - 1))}
                  disabled={carouselIndex === 0}
                  className="w-8 h-8 rounded-full border flex items-center justify-center transition-all hover:bg-[#f0e8d4] disabled:opacity-30"
                  style={{ borderColor: "rgba(110,80,40,0.2)" }}
                >
                  <ChevronLeft className="w-4 h-4 text-[#4a2c17]" />
                </button>
                <button
                  onClick={() => setCarouselIndex(Math.min(maxIndex, carouselIndex + 1))}
                  disabled={carouselIndex >= maxIndex}
                  className="w-8 h-8 rounded-full border flex items-center justify-center transition-all hover:bg-[#f0e8d4] disabled:opacity-30"
                  style={{ borderColor: "rgba(110,80,40,0.2)" }}
                >
                  <ChevronRight className="w-4 h-4 text-[#4a2c17]" />
                </button>
              </div>
            )}
          </div>

          {activeLoans.length === 0 ? (
            <div
              className="rounded-xl p-10 border text-center"
              style={{ borderColor: "rgba(110,80,40,0.12)", background: "#f5ead4" }}
            >
              <BookOpen className="w-10 h-10 mx-auto mb-3 text-[#c4a87a]" />
              <p className="text-[#7a6a50]" style={{ fontFamily: "var(--font-serif)" }}>
                No active loans. Visit the Library to borrow books.
              </p>
              <Link
                to="/catalog"
                className="inline-block mt-4 px-5 py-2 rounded-lg text-sm"
                style={{ background: "#6aa193", color: "white" }}
              >
                Browse Catalog
              </Link>
            </div>
          ) : (
            <div className="overflow-hidden">
              <div
                className="flex gap-4 transition-transform duration-300"
                style={{ transform: `translateX(calc(-${carouselIndex * (100 / itemsPerView + 1)}% - ${carouselIndex * 16}px))` }}
              >
                {activeLoans.map((loan) => {
                  const book = books.find((b) => b.id === loan.bookId);
                  if (!book) return null;
                  const daysLeft = getDaysLeft(loan.dueDate);
                  const isOverdue = daysLeft < 0;
                  const isWarning = daysLeft >= 0 && daysLeft <= 3;
                  const returned = returnedConfirm === loan.id;

                  return (
                    <motion.div
                      key={loan.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex-shrink-0 rounded-xl border overflow-hidden"
                      style={{
                        width: `calc(${100 / itemsPerView}% - 8px)`,
                        minWidth: "280px",
                        background: "#fdf5e6",
                        borderColor: isOverdue
                          ? "rgba(192,57,43,0.3)"
                          : isWarning
                          ? "rgba(254,190,72,0.4)"
                          : "rgba(110,80,40,0.12)",
                        boxShadow: "0 2px 12px rgba(74,44,23,0.06)",
                      }}
                    >
                      <div className="flex gap-4 p-4">
                        <div className="w-20 h-28 rounded-lg overflow-hidden flex-shrink-0 shadow-md">
                          <img
                            src={book.coverUrl}
                            alt={book.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className="text-[#0e0d0b] leading-snug mb-1 truncate"
                            style={{ fontFamily: "var(--font-serif)", fontSize: "15px", fontWeight: 600 }}
                          >
                            {book.title}
                          </p>
                          <p className="text-xs text-[#7a6a50] mb-3">{book.author}</p>

                          <div
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs mb-4"
                            style={{
                              background: isOverdue
                                ? "rgba(192,57,43,0.1)"
                                : isWarning
                                ? "rgba(254,190,72,0.15)"
                                : "rgba(106,161,147,0.12)",
                              color: isOverdue ? "#c0392b" : isWarning ? "#8b6520" : "#4d7d70",
                            }}
                          >
                            <Clock className="w-3 h-3" />
                            {isOverdue
                              ? `${Math.abs(daysLeft)}d overdue`
                              : `${daysLeft}d remaining`}
                          </div>

                          <p className="text-[10px] text-[#7a6a50] mb-3 uppercase tracking-wide">
                            Due: {formatDate(loan.dueDate)}
                          </p>

                          <div className="flex gap-2">
                            <button
                              onClick={() => handleReturn(loan.id)}
                              disabled={returned}
                              className="flex-1 py-1.5 rounded-lg text-xs border transition-all hover:bg-[#f0e8d4] flex items-center justify-center gap-1"
                              style={{
                                borderColor: "rgba(110,80,40,0.2)",
                                background: returned ? "#6aa193" : "transparent",
                                color: returned ? "white" : "#4a2c17",
                              }}
                            >
                              {returned ? (
                                <><CheckCircle2 className="w-3 h-3" /> Returned!</>
                              ) : (
                                <><RotateCcw className="w-3 h-3" /> Return</>
                              )}
                            </button>
                            {loan.renewCount >= 1 ? (
                              <div
                                className="flex-1 py-1.5 rounded-lg text-xs flex items-center justify-center gap-1"
                                style={{ background: "rgba(110,80,40,0.08)", color: "#7a6a50" }}
                                title="Loans may only be renewed once"
                              >
                                <RefreshCw className="w-3 h-3" />
                                Already Renewed
                              </div>
                            ) : (
                              <button
                                onClick={() => renewBook(loan.id)}
                                className="flex-1 py-1.5 rounded-lg text-xs transition-all flex items-center justify-center gap-1"
                                style={{ background: "linear-gradient(135deg, #6aa193, #4d7d70)", color: "white" }}
                                title="1 renewal allowed per loan"
                              >
                                <RefreshCw className="w-3 h-3" />
                                Renew (1 left)
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      {/* Due date bar */}
                      <div
                        className="h-1 w-full"
                        style={{
                          background: isOverdue
                            ? "#c0392b"
                            : isWarning
                            ? "#febe48"
                            : "#6aa193",
                        }}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Recent Purchases */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 style={{ fontFamily: "var(--font-serif)", color: "#4a2c17", fontSize: "22px" }}>
                Your Collection
              </h2>
              <p className="text-sm text-[#7a6a50]">Books you've purchased</p>
            </div>
            <Link
              to="/catalog"
              className="text-sm text-[#6aa193] hover:text-[#4d7d70] transition-colors"
            >
              Browse more →
            </Link>
          </div>

          {myPurchases.length === 0 ? (
            <div
              className="rounded-xl p-8 border text-center"
              style={{ borderColor: "rgba(110,80,40,0.12)", background: "#f5ead4" }}
            >
              <p className="text-[#7a6a50] text-sm">No purchases yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {myPurchases.slice(0, 3).map((purchase) => {
                const book = books.find((b) => b.id === purchase.bookId);
                if (!book) return null;
                return (
                  <motion.div
                    key={purchase.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-4 rounded-xl border p-4 transition-all hover:shadow-md"
                    style={{
                      background: "#fdf5e6",
                      borderColor: "rgba(110,80,40,0.12)",
                    }}
                  >
                    <div className="w-14 h-20 rounded-lg overflow-hidden flex-shrink-0 shadow-sm">
                      <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p
                        className="text-[#0e0d0b] truncate"
                        style={{ fontFamily: "var(--font-serif)", fontSize: "14px", fontWeight: 600 }}
                      >
                        {book.title}
                      </p>
                      <p className="text-xs text-[#7a6a50]">{book.author}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: "rgba(238,198,125,0.3)", color: "#8b6520" }}
                        >
                          ${purchase.amount.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-[#7a6a50]">{formatDate(purchase.purchaseDate)}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Fines Summary */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 style={{ fontFamily: "var(--font-serif)", color: "#4a2c17", fontSize: "22px" }}>
              Recent Fines
            </h2>
            <Link to="/fines" className="text-sm text-[#6aa193] hover:text-[#4d7d70] transition-colors">
              View all →
            </Link>
          </div>

          <div
            className="rounded-xl border overflow-hidden"
            style={{ borderColor: "rgba(110,80,40,0.12)" }}
          >
            {fines.filter((f) => f.userId === uid).length === 0 ? (
              <div className="p-8 text-center" style={{ background: "#f5ead4" }}>
                <p className="text-[#7a6a50] text-sm">No fines on record. Keep up the good work!</p>
              </div>
            ) : (
              fines
                .filter((f) => f.userId === uid)
                .slice(0, 3)
                .map((fine, i) => (
                  <div
                    key={fine.id}
                    className="flex items-center justify-between px-5 py-4 border-b last:border-b-0 hover:bg-[#f5ead4] transition-colors"
                    style={{ borderColor: "rgba(110,80,40,0.08)", background: i % 2 === 0 ? "#fdf5e6" : "#fdf0d8" }}
                  >
                    <div>
                      <p className="text-sm text-[#0e0d0b]">{fine.reason}</p>
                      <p className="text-xs text-[#7a6a50] mt-0.5">{formatDate(fine.issuedDate)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className="text-sm font-medium"
                        style={{ color: fine.status === "paid" ? "#4d7d70" : "#c0392b" }}
                      >
                        ${fine.amount.toFixed(2)}
                      </span>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full border"
                        style={{
                          background: fine.status === "paid" ? "rgba(106,161,147,0.12)" : "rgba(192,57,43,0.1)",
                          color: fine.status === "paid" ? "#4d7d70" : "#c0392b",
                          borderColor: fine.status === "paid" ? "rgba(106,161,147,0.3)" : "rgba(192,57,43,0.3)",
                        }}
                      >
                        {fine.status === "paid" ? "Paid" : "Unpaid"}
                      </span>
                      {fine.status === "unpaid" && (
                        <button
                          onClick={() => payFine(fine.id)}
                          className="text-xs px-3 py-1.5 rounded-lg transition-all hover:shadow-sm"
                          style={{ background: "#c0392b", color: "white" }}
                        >
                          Pay
                        </button>
                      )}
                    </div>
                  </div>
                ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}