import { useState } from "react";
import { useApp, Book } from "../context/AppContext";
import {
  BookOpen,
  BookPlus,
  Save,
  Loader2,
  Edit3,
  ShieldCheck,
  Search,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export function CatalogManagementPage() {
  const { books, updateBook, addBook, lookupIsbn, currentUser } = useApp();

  // ── Edit book ───────────────────────────────────────────────────────────────
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Book>>({});
  const [saving, setSaving] = useState(false);

  // ── Add book form ────────────────────────────────────────────────────────────
  const [addOpen, setAddOpen] = useState(true);
  const [isbnQuery, setIsbnQuery] = useState("");
  const [isbnLoading, setIsbnLoading] = useState(false);
  const [isbnError, setIsbnError] = useState("");
  const [bookForm, setBookForm] = useState<Partial<Book>>({
    title: "", author: "", description: "", coverUrl: "",
    borrowStock: 3, purchaseStock: 5, purchasePrice: 14.99, isbn: "", genre: [],
  });
  const [genreInput, setGenreInput] = useState("");
  const [savedBook, setSavedBook] = useState(false);
  const [savingBook, setSavingBook] = useState(false);

  if (!currentUser || (currentUser.role !== "LIBRARIAN" && currentUser.role !== "ADMIN")) {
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

  // ── Edit handlers ────────────────────────────────────────────────────────────
  const startEditing = (book: Book) => { setEditingId(book.id); setEditForm({ ...book }); };
  const cancelEditing = () => { setEditingId(null); setEditForm({}); };
  const handleSave = async (id: string) => {
    setSaving(true);
    await updateBook(id, {
      title: editForm.title || "", author: editForm.author || "",
      isbn: editForm.isbn || "", description: editForm.description || "",
      coverUrl: editForm.coverUrl || "", borrowStock: editForm.borrowStock ?? 0,
      purchaseStock: editForm.purchaseStock ?? 0, purchasePrice: editForm.purchasePrice ?? 0,
      genre: editForm.genre || [],
    });
    setSaving(false);
    setEditingId(null);
  };
  const updateField = (key: keyof Book, value: string | number) =>
    setEditForm((prev) => ({ ...prev, [key]: value }));

  // ── Add Book handlers ────────────────────────────────────────────────────────
  const handleISBNLookup = async () => {
    if (!isbnQuery.trim()) return;
    setIsbnLoading(true); setIsbnError("");
    const result = await lookupIsbn(isbnQuery);
    if (result) {
      setBookForm((prev) => ({ ...prev, ...result, isbn: isbnQuery }));
      if (result.genre) setGenreInput(result.genre.join(", "));
    } else {
      setIsbnError("No book found for this ISBN. Enter details manually.");
    }
    setIsbnLoading(false);
  };

  const handleSaveBook = async () => {
    if (!bookForm.title || !bookForm.author) return;
    setSavingBook(true);
    await addBook({
      isbn: bookForm.isbn || "", title: bookForm.title || "", author: bookForm.author || "",
      genre: genreInput.split(",").map((g) => g.trim()).filter(Boolean),
      description: bookForm.description || "",
      coverUrl: bookForm.coverUrl || "https://images.unsplash.com/photo-1519304520401-239e2a56a1aa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&q=80",
      borrowStock: bookForm.borrowStock ?? 3, purchaseStock: bookForm.purchaseStock ?? 5,
      purchasePrice: bookForm.purchasePrice ?? 14.99,
    });
    setSavedBook(true); setSavingBook(false);
    setTimeout(() => {
      setSavedBook(false);
      setBookForm({ title: "", author: "", description: "", coverUrl: "", borrowStock: 3, purchaseStock: 5, purchasePrice: 14.99, isbn: "", genre: [] });
      setGenreInput(""); setIsbnQuery("");
    }, 2000);
  };

  const updateAddField = (key: keyof Book, value: string | number) =>
    setBookForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="min-h-screen pb-12" style={{ background: "#fdf5e6", fontFamily: "var(--font-sans)" }}>
      {/* Page Header */}
      <div className="border-b py-10 px-6 mb-8" style={{ background: "linear-gradient(135deg, #3d2209 0%, #4a2c17 100%)", borderColor: "rgba(238,198,125,0.2)" }}>
        <div className="h-px w-full mb-6" style={{ background: "linear-gradient(90deg, transparent, #eec67d 20%, #febe48 50%, #eec67d 80%, transparent)" }} />
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "rgba(254,190,72,0.15)", border: "1px solid rgba(254,190,72,0.3)" }}>
            <BookOpen className="w-6 h-6 text-[#febe48]" />
          </div>
          <div>
            <p className="text-[#eec67d]/60 text-xs uppercase tracking-[0.2em]">Staff Access</p>
            <h1 className="text-white" style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(22px,4vw,32px)", fontWeight: 600 }}>
              Catalog Management
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 space-y-8">

        {/* ── Add New Book (collapsible) ───────────────────────────────────── */}
        <div className="rounded-2xl border overflow-hidden" style={{ borderColor: "rgba(110,80,40,0.15)", background: "white", boxShadow: "0 4px 20px rgba(74,44,23,0.05)" }}>
          {/* Header toggle */}
          <button
            onClick={() => setAddOpen((o) => !o)}
            className="w-full flex items-center justify-between px-6 py-4 transition-colors hover:bg-[#fdf5e6]"
            style={{ borderBottom: addOpen ? "1px solid rgba(110,80,40,0.12)" : "none" }}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(106,161,147,0.15)" }}>
                <BookPlus className="w-4 h-4 text-[#6aa193]" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-[#4a2c17]" style={{ fontFamily: "var(--font-serif)" }}>Add New Volume</p>
                <p className="text-xs text-[#7a6a50]">Expand the collection via ISBN or manual entry</p>
              </div>
            </div>
            {addOpen ? <ChevronUp className="w-4 h-4 text-[#7a6a50]" /> : <ChevronDown className="w-4 h-4 text-[#7a6a50]" />}
          </button>

          {addOpen && (
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: ISBN + basic fields */}
                <div className="lg:col-span-2 space-y-4">
                  {/* ISBN row */}
                  <div>
                    <p className="text-xs text-[#7a6a50] uppercase tracking-[0.1em] mb-2 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full inline-block" style={{ background: "#febe48" }} />
                      Auto-fill by ISBN
                    </p>
                    <div className="flex gap-2 p-1 rounded-xl border" style={{ borderColor: "rgba(254,190,72,0.3)", background: "rgba(254,190,72,0.06)" }}>
                      <input
                        value={isbnQuery}
                        onChange={(e) => setIsbnQuery(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleISBNLookup()}
                        placeholder="978-0-06-112008-4"
                        className="flex-1 bg-transparent outline-none text-sm px-2 text-[#0e0d0b] placeholder-[#a89070]"
                      />
                      <button
                        onClick={handleISBNLookup}
                        disabled={isbnLoading}
                        className="px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-all"
                        style={{ background: "#febe48", color: "#0e0d0b" }}
                      >
                        {isbnLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3" />}
                        Lookup
                      </button>
                    </div>
                    {isbnError && <p className="text-[11px] text-[#c0392b] mt-1.5">{isbnError}</p>}
                  </div>

                  {/* Text fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { key: "title", label: "Title", placeholder: "Book title" },
                      { key: "author", label: "Author", placeholder: "Author name" },
                      { key: "isbn", label: "ISBN", placeholder: "978-..." },
                      { key: "coverUrl", label: "Cover URL", placeholder: "https://..." },
                    ].map(({ key, label, placeholder }) => (
                      <div key={key}>
                        <label className="block text-xs text-[#7a6a50] mb-1.5 uppercase tracking-[0.08em]">{label}</label>
                        <input
                          value={(bookForm[key as keyof typeof bookForm] as string) ?? ""}
                          onChange={(e) => updateAddField(key as keyof Book, e.target.value)}
                          placeholder={placeholder}
                          className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                          style={{ borderColor: "rgba(110,80,40,0.18)", background: "#fdf5e6", color: "#0e0d0b" }}
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs text-[#7a6a50] mb-1.5 uppercase tracking-[0.08em]">Description</label>
                    <textarea
                      value={bookForm.description ?? ""}
                      onChange={(e) => updateAddField("description", e.target.value)}
                      rows={2}
                      placeholder="Brief synopsis..."
                      className="w-full px-3 py-2 rounded-lg border text-sm outline-none resize-none"
                      style={{ borderColor: "rgba(110,80,40,0.18)", background: "#fdf5e6", color: "#0e0d0b" }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#7a6a50] mb-1.5 uppercase tracking-[0.08em]">Genres (comma-separated)</label>
                    <input
                      value={genreInput}
                      onChange={(e) => setGenreInput(e.target.value)}
                      placeholder="Fantasy, Adventure"
                      className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                      style={{ borderColor: "rgba(110,80,40,0.18)", background: "#fdf5e6", color: "#0e0d0b" }}
                    />
                  </div>
                </div>

                {/* Right: stock, price, cover preview & save */}
                <div className="space-y-4">
                  {bookForm.coverUrl && (
                    <div className="flex gap-3 items-start p-3 rounded-xl border" style={{ borderColor: "rgba(110,80,40,0.12)", background: "#f5ead4" }}>
                      <img src={bookForm.coverUrl} alt="Cover" className="w-14 h-20 rounded-lg object-cover shadow-sm flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#0e0d0b] truncate" style={{ fontFamily: "var(--font-serif)" }}>{bookForm.title}</p>
                        <p className="text-[11px] text-[#7a6a50]">{bookForm.author}</p>
                      </div>
                    </div>
                  )}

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
                          step={key === "purchasePrice" ? "0.01" : "1"}
                          value={(bookForm[key as keyof typeof bookForm] as number) ?? ""}
                          onChange={(e) => updateAddField(key as keyof Book, parseFloat(e.target.value))}
                          className="w-full px-2 py-2 rounded-lg border text-sm outline-none text-center"
                          style={{ borderColor: "rgba(110,80,40,0.18)", background: "#fdf5e6", color: "#0e0d0b" }}
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleSaveBook}
                    disabled={!bookForm.title || !bookForm.author || savingBook || savedBook}
                    className="w-full py-3 rounded-xl flex items-center justify-center gap-2 text-sm transition-all disabled:opacity-50"
                    style={{
                      background: savedBook ? "linear-gradient(135deg, #6aa193, #4d7d70)" : "linear-gradient(135deg, #4a2c17, #6b3d20)",
                      color: "#fdf5e6", boxShadow: "0 4px 12px rgba(74,44,23,0.25)",
                    }}
                  >
                    {savingBook ? <Loader2 className="w-4 h-4 animate-spin" />
                      : savedBook ? <><Check className="w-4 h-4" /> Book Added!</>
                      : <><Save className="w-4 h-4" /> Save to Library</>}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Edit Table ──────────────────────────────────────────────────────── */}
        <div className="rounded-xl border overflow-hidden" style={{ borderColor: "rgba(110,80,40,0.15)", background: "white", boxShadow: "0 4px 20px rgba(74,44,23,0.05)" }}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b text-[10px] uppercase tracking-[0.1em]" style={{ background: "#f5ead4", borderColor: "rgba(110,80,40,0.15)", color: "#7a6a50" }}>
                  <th className="px-4 py-3 font-medium">Book Details</th>
                  <th className="px-4 py-3 font-medium">ISBN</th>
                  <th className="px-4 py-3 font-medium">Borrow Stock</th>
                  <th className="px-4 py-3 font-medium">Purchase Stock</th>
                  <th className="px-4 py-3 font-medium">Price ($)</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book, idx) => {
                  const isEditing = editingId === book.id;
                  return (
                    <tr key={book.id} className="border-b last:border-0 hover:bg-[#fdf5e6]/50 transition-colors" style={{ borderColor: "rgba(110,80,40,0.08)", background: idx % 2 === 0 ? "white" : "rgba(253,245,230,0.3)" }}>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <div className="space-y-2">
                            <input className="w-full text-sm px-2 py-1.5 border rounded-md outline-none" value={editForm.title ?? ""} onChange={(e) => updateField("title", e.target.value)} placeholder="Title" />
                            <input className="w-full text-xs px-2 py-1 border rounded-md outline-none" value={editForm.author ?? ""} onChange={(e) => updateField("author", e.target.value)} placeholder="Author" />
                          </div>
                        ) : (
                          <div>
                            <p className="text-sm font-medium text-[#0e0d0b] line-clamp-1">{book.title}</p>
                            <p className="text-xs text-[#7a6a50] line-clamp-1">{book.author}</p>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {isEditing ? (
                          <input className="w-full text-xs px-2 py-1.5 border rounded-md outline-none" value={editForm.isbn ?? ""} onChange={(e) => updateField("isbn", e.target.value)} />
                        ) : (
                          <span className="text-xs font-mono text-[#7a6a50]">{book.isbn}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {isEditing ? (
                          <input type="number" className="w-20 text-sm px-2 py-1.5 border rounded-md outline-none text-center" value={editForm.borrowStock ?? 0} onChange={(e) => updateField("borrowStock", parseInt(e.target.value) || 0)} />
                        ) : (
                          <span className="text-sm text-[#0e0d0b]">{book.borrowStock}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {isEditing ? (
                          <input type="number" className="w-20 text-sm px-2 py-1.5 border rounded-md outline-none text-center" value={editForm.purchaseStock ?? 0} onChange={(e) => updateField("purchaseStock", parseInt(e.target.value) || 0)} />
                        ) : (
                          <span className="text-sm text-[#0e0d0b]">{book.purchaseStock}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {isEditing ? (
                          <input type="number" step="0.01" className="w-24 text-sm px-2 py-1.5 border rounded-md outline-none text-right" value={editForm.purchasePrice ?? 0} onChange={(e) => updateField("purchasePrice", parseFloat(e.target.value) || 0)} />
                        ) : (
                          <span className="text-sm text-[#0e0d0b]">${book.purchasePrice.toFixed(2)}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top text-right">
                        {isEditing ? (
                          <div className="flex justify-end gap-2">
                            <button onClick={cancelEditing} className="text-xs px-3 py-1.5 rounded-md border text-[#7a6a50] hover:bg-gray-50">Cancel</button>
                            <button onClick={() => handleSave(book.id)} disabled={saving} className="text-xs px-3 py-1.5 rounded-md flex items-center gap-1 text-white disabled:opacity-50" style={{ background: "#6aa193" }}>
                              {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                              Save
                            </button>
                          </div>
                        ) : (
                          <button onClick={() => startEditing(book)} className="text-xs px-3 py-1.5 rounded-md border flex items-center gap-1 ml-auto transition-colors" style={{ borderColor: "rgba(110,80,40,0.2)", color: "#4a2c17", background: "#fdf5e6" }}>
                            <Edit3 className="w-3 h-3" />
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
