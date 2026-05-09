import { useState, useMemo } from "react";
import {
  Search,
  BookOpen,
  ShoppingCart,
  Filter,
  X,
  Check,
  SlidersHorizontal,
} from "lucide-react";
import { useApp, Book } from "../context/AppContext";
import { motion, AnimatePresence } from "motion/react";

const ALL_GENRES = [
  "Fantasy",
  "Sci-Fi",
  "Mystery",
  "Romance",
  "Historical Fiction",
  "History",
  "Biography",
  "Literary Fiction",
  "Adventure",
  "Philosophy",
  "Dark Fiction",
  "Thriller",
];

interface BookCardProps {
  book: Book;
  onBorrow: (id: string) => void;
  onBuy: (id: string) => void;
  borrowed: boolean;
  bought: boolean;
}

function BookCard({ book, onBorrow, onBuy, borrowed, bought }: BookCardProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="rounded-2xl border overflow-hidden flex flex-col transition-all duration-300"
      style={{
        background: "#fdf5e6",
        borderColor: hovered ? "rgba(106,161,147,0.35)" : "rgba(110,80,40,0.12)",
        boxShadow: hovered
          ? "0 12px 32px rgba(74,44,23,0.14), 0 2px 8px rgba(74,44,23,0.08)"
          : "0 2px 8px rgba(74,44,23,0.05)",
        transform: hovered ? "translateY(-2px)" : "none",
      }}
    >
      {/* Cover Image */}
      <div className="relative overflow-hidden" style={{ height: "220px" }}>
        <img
          src={book.coverUrl}
          alt={book.title}
          className="w-full h-full object-cover transition-transform duration-500"
          style={{ transform: hovered ? "scale(1.04)" : "scale(1)" }}
        />
        {/* Overlay with description on hover */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 flex items-end p-4"
              style={{ background: "linear-gradient(0deg, rgba(74,44,23,0.9) 0%, rgba(74,44,23,0.4) 60%, transparent 100%)" }}
            >
              <p className="text-[#fdf5e6]/90 text-xs leading-relaxed line-clamp-3">
                {book.description}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stock indicators on image */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span
            className="text-[10px] px-2 py-0.5 rounded-full backdrop-blur-sm"
            style={{
              background: book.borrowStock > 0 ? "rgba(106,161,147,0.9)" : "rgba(120,80,60,0.85)",
              color: "white",
            }}
          >
            Borrow: {book.borrowStock > 0 ? `${book.borrowStock} left` : "None"}
          </span>
          <span
            className="text-[10px] px-2 py-0.5 rounded-full backdrop-blur-sm"
            style={{
              background: book.purchaseStock > 0 ? "rgba(74,44,23,0.88)" : "rgba(120,80,60,0.85)",
              color: "#eec67d",
            }}
          >
            Buy: {book.purchaseStock > 0 ? `${book.purchaseStock} @ $${book.purchasePrice}` : "OOS"}
          </span>
        </div>

        {/* Borrow count badge */}
        <div
          className="absolute top-3 right-3 text-[10px] px-2 py-0.5 rounded-full"
          style={{ background: "rgba(0,0,0,0.5)", color: "rgba(255,255,255,0.75)" }}
        >
          📚 {book.totalBorrowCount}
        </div>
      </div>

      {/* Book Info */}
      <div className="p-4 flex-1 flex flex-col">
        <h3
          className="text-[#0e0d0b] leading-snug mb-1 line-clamp-2"
          style={{ fontFamily: "var(--font-serif)", fontSize: "15px", fontWeight: 600 }}
        >
          {book.title}
        </h3>
        <p className="text-xs text-[#7a6a50] mb-3">{book.author}</p>

        {/* Genre Pills */}
        <div className="flex flex-wrap gap-1 mb-4">
          {book.genre.map((g) => (
            <span
              key={g}
              className="text-[10px] px-2 py-0.5 rounded-full"
              style={{ background: "rgba(106,161,147,0.12)", color: "#4d7d70", border: "1px solid rgba(106,161,147,0.2)" }}
            >
              {g}
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-auto">
          <button
            onClick={() => onBorrow(book.id)}
            disabled={book.borrowStock === 0 || borrowed}
            className="flex-1 py-2.5 rounded-lg text-xs border transition-all duration-200 flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#f0e8d4]"
            style={{
              borderColor: borrowed ? "#6aa193" : "rgba(74,44,23,0.25)",
              color: borrowed ? "#6aa193" : "#4a2c17",
              background: borrowed ? "rgba(106,161,147,0.08)" : "transparent",
            }}
          >
            {borrowed ? <Check className="w-3 h-3" /> : <BookOpen className="w-3 h-3" />}
            {borrowed ? "Borrowed!" : book.borrowStock === 0 ? "Unavailable" : "Borrow"}
          </button>
          <button
            onClick={() => onBuy(book.id)}
            disabled={book.purchaseStock === 0 || bought}
            className="flex-1 py-2.5 rounded-lg text-xs transition-all duration-200 flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: bought
                ? "rgba(106,161,147,0.8)"
                : book.purchaseStock > 0
                ? "linear-gradient(135deg, #4a2c17, #6b3d20)"
                : "#a0856a",
              color: "white",
              boxShadow: !bought && book.purchaseStock > 0 ? "0 2px 8px rgba(74,44,23,0.25)" : "none",
            }}
          >
            {bought ? <Check className="w-3 h-3" /> : <ShoppingCart className="w-3 h-3" />}
            {bought ? "Purchased!" : book.purchaseStock === 0 ? "Out of Stock" : `$${book.purchasePrice}`}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function CatalogPage() {
  const { books, loans, purchases, currentUser, borrowBook, buyBook } = useApp();
  const [search, setSearch] = useState("");
  const [authorSearch, setAuthorSearch] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [justBorrowed, setJustBorrowed] = useState<string[]>([]);
  const [justBought, setJustBought] = useState<string[]>([]);

  const uid = currentUser ? String(currentUser.id) : null;
  const activeLoans = loans.filter(
    (l) => l.userId === uid && (l.status === "active" || l.status === "overdue")
  );
  const myPurchases = purchases.filter((p) => p.userId === uid);

  const toggleGenre = (g: string) => {
    setSelectedGenres((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );
  };

  const filteredBooks = useMemo(() => {
    return books.filter((b) => {
      const matchTitle = b.title.toLowerCase().includes(search.toLowerCase());
      const matchAuthor = b.author.toLowerCase().includes(authorSearch.toLowerCase());
      const matchGenre =
        selectedGenres.length === 0 ||
        b.genre.some((g) => selectedGenres.includes(g));
      return matchTitle && matchAuthor && matchGenre;
    });
  }, [books, search, authorSearch, selectedGenres]);

  const handleBorrow = async (bookId: string) => {
    await borrowBook(bookId);
    setJustBorrowed((prev) => [...prev, bookId]);
    setTimeout(() => setJustBorrowed((prev) => prev.filter((id) => id !== bookId)), 2500);
  };

  const handleBuy = async (bookId: string) => {
    await buyBook(bookId);
    setJustBought((prev) => [...prev, bookId]);
    setTimeout(() => setJustBought((prev) => prev.filter((id) => id !== bookId)), 2500);
  };

  const isBorrowed = (bookId: string) =>
    justBorrowed.includes(bookId) ||
    activeLoans.some((l) => l.bookId === bookId);
  const isBought = (bookId: string) =>
    justBought.includes(bookId) ||
    myPurchases.some((p) => p.bookId === bookId);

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
        <div className="max-w-7xl mx-auto">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#7a6a50] uppercase tracking-[0.2em] mb-2">Browse</p>
              <h1
                className="text-[#4a2c17] mb-2"
                style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(26px, 4vw, 36px)", fontWeight: 600 }}
              >
                The Library Catalog
              </h1>
              <p className="text-sm text-[#7a6a50]">
                {books.length} volumes available · Borrow for 14 days · Renew up to twice
              </p>
            </div>
            <div
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl border"
              style={{ borderColor: "rgba(110,80,40,0.15)", background: "#fdf5e6" }}
            >
              <BookOpen className="w-4 h-4 text-[#6aa193]" />
              <span className="text-sm text-[#7a6a50]">
                {filteredBooks.length} titles shown
              </span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div
              className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border transition-all"
              style={{
                borderColor: "rgba(110,80,40,0.18)",
                background: "white",
                boxShadow: "0 1px 4px rgba(74,44,23,0.06)",
              }}
            >
              <Search className="w-4 h-4 text-[#7a6a50] flex-shrink-0" />
              <input
                placeholder="Search by title…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent outline-none text-sm text-[#0e0d0b] placeholder-[#a89070]"
                style={{ fontFamily: "var(--font-sans)" }}
              />
              {search && (
                <button onClick={() => setSearch("")} className="text-[#7a6a50] hover:text-[#4a2c17]">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <div
              className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border"
              style={{
                borderColor: "rgba(110,80,40,0.18)",
                background: "white",
                boxShadow: "0 1px 4px rgba(74,44,23,0.06)",
              }}
            >
              <Search className="w-4 h-4 text-[#7a6a50] flex-shrink-0" />
              <input
                placeholder="Search by author…"
                value={authorSearch}
                onChange={(e) => setAuthorSearch(e.target.value)}
                className="flex-1 bg-transparent outline-none text-sm text-[#0e0d0b] placeholder-[#a89070]"
                style={{ fontFamily: "var(--font-sans)" }}
              />
              {authorSearch && (
                <button onClick={() => setAuthorSearch("")} className="text-[#7a6a50] hover:text-[#4a2c17]">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl border transition-all"
              style={{
                borderColor: showFilters ? "#6aa193" : "rgba(110,80,40,0.18)",
                background: showFilters ? "rgba(106,161,147,0.08)" : "white",
                color: showFilters ? "#4d7d70" : "#4a2c17",
              }}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="text-sm">Genres</span>
              {selectedGenres.length > 0 && (
                <span
                  className="w-5 h-5 rounded-full text-[10px] flex items-center justify-center text-white"
                  style={{ background: "#6aa193" }}
                >
                  {selectedGenres.length}
                </span>
              )}
            </button>
          </div>

          {/* Genre Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-4 overflow-hidden"
              >
                <div className="flex flex-wrap gap-2 py-2">
                  {ALL_GENRES.map((g) => (
                    <button
                      key={g}
                      onClick={() => toggleGenre(g)}
                      className="text-xs px-3 py-1.5 rounded-full border transition-all"
                      style={{
                        background: selectedGenres.includes(g) ? "#6aa193" : "#f5ead4",
                        color: selectedGenres.includes(g) ? "white" : "#4a2c17",
                        borderColor: selectedGenres.includes(g) ? "#6aa193" : "rgba(110,80,40,0.18)",
                      }}
                    >
                      {selectedGenres.includes(g) && <Check className="w-3 h-3 inline mr-1" />}
                      {g}
                    </button>
                  ))}
                  {selectedGenres.length > 0 && (
                    <button
                      onClick={() => setSelectedGenres([])}
                      className="text-xs px-3 py-1.5 rounded-full text-[#c0392b] border border-red-200 bg-red-50"
                    >
                      <X className="w-3 h-3 inline mr-1" />
                      Clear
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Book Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {filteredBooks.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-[#c4a87a]" />
            <p
              className="text-[#4a2c17] mb-2"
              style={{ fontFamily: "var(--font-serif)", fontSize: "18px" }}
            >
              No books found
            </p>
            <p className="text-sm text-[#7a6a50]">Try adjusting your search or genre filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onBorrow={handleBorrow}
                onBuy={handleBuy}
                borrowed={isBorrowed(book.id)}
                bought={isBought(book.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
