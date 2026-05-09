import { useState } from "react";
import { useApp, Book } from "../context/AppContext";
import { BookOpen, Save, Loader2, Edit3, ShieldCheck } from "lucide-react";

export function CatalogManagementPage() {
  const { books, updateBook, currentUser } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Book>>({});
  const [saving, setSaving] = useState(false);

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

  const startEditing = (book: Book) => {
    setEditingId(book.id);
    setEditForm({ ...book });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleSave = async (id: string) => {
    setSaving(true);
    await updateBook(id, {
      title: editForm.title || "",
      author: editForm.author || "",
      isbn: editForm.isbn || "",
      description: editForm.description || "",
      coverUrl: editForm.coverUrl || "",
      borrowStock: editForm.borrowStock ?? 0,
      purchaseStock: editForm.purchaseStock ?? 0,
      purchasePrice: editForm.purchasePrice ?? 0,
      genre: editForm.genre || [],
    });
    setSaving(false);
    setEditingId(null);
  };

  const updateField = (key: keyof Book, value: string | number) => {
    setEditForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen pb-12" style={{ background: "#fdf5e6", fontFamily: "var(--font-sans)" }}>
      {/* Page Header */}
      <div
        className="border-b py-10 px-6 mb-8"
        style={{
          background: "linear-gradient(135deg, #3d2209 0%, #4a2c17 100%)",
          borderColor: "rgba(238,198,125,0.2)",
        }}
      >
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

      <div className="max-w-7xl mx-auto px-6">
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
                      
                      {/* Title & Author */}
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              className="w-full text-sm px-2 py-1.5 border rounded-md outline-none"
                              value={editForm.title ?? ""}
                              onChange={(e) => updateField("title", e.target.value)}
                              placeholder="Title"
                            />
                            <input
                              className="w-full text-xs px-2 py-1 border rounded-md outline-none"
                              value={editForm.author ?? ""}
                              onChange={(e) => updateField("author", e.target.value)}
                              placeholder="Author"
                            />
                          </div>
                        ) : (
                          <div>
                            <p className="text-sm font-medium text-[#0e0d0b] line-clamp-1">{book.title}</p>
                            <p className="text-xs text-[#7a6a50] line-clamp-1">{book.author}</p>
                          </div>
                        )}
                      </td>

                      {/* ISBN */}
                      <td className="px-4 py-3 align-top">
                        {isEditing ? (
                          <input
                            className="w-full text-xs px-2 py-1.5 border rounded-md outline-none"
                            value={editForm.isbn ?? ""}
                            onChange={(e) => updateField("isbn", e.target.value)}
                          />
                        ) : (
                          <span className="text-xs font-mono text-[#7a6a50]">{book.isbn}</span>
                        )}
                      </td>

                      {/* Borrow Stock */}
                      <td className="px-4 py-3 align-top">
                        {isEditing ? (
                          <input
                            type="number"
                            className="w-20 text-sm px-2 py-1.5 border rounded-md outline-none text-center"
                            value={editForm.borrowStock ?? 0}
                            onChange={(e) => updateField("borrowStock", parseInt(e.target.value) || 0)}
                          />
                        ) : (
                          <span className="text-sm text-[#0e0d0b]">{book.borrowStock}</span>
                        )}
                      </td>

                      {/* Purchase Stock */}
                      <td className="px-4 py-3 align-top">
                        {isEditing ? (
                          <input
                            type="number"
                            className="w-20 text-sm px-2 py-1.5 border rounded-md outline-none text-center"
                            value={editForm.purchaseStock ?? 0}
                            onChange={(e) => updateField("purchaseStock", parseInt(e.target.value) || 0)}
                          />
                        ) : (
                          <span className="text-sm text-[#0e0d0b]">{book.purchaseStock}</span>
                        )}
                      </td>

                      {/* Price */}
                      <td className="px-4 py-3 align-top">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.01"
                            className="w-24 text-sm px-2 py-1.5 border rounded-md outline-none text-right"
                            value={editForm.purchasePrice ?? 0}
                            onChange={(e) => updateField("purchasePrice", parseFloat(e.target.value) || 0)}
                          />
                        ) : (
                          <span className="text-sm text-[#0e0d0b]">${book.purchasePrice.toFixed(2)}</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 align-top text-right">
                        {isEditing ? (
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={cancelEditing}
                              className="text-xs px-3 py-1.5 rounded-md border text-[#7a6a50] hover:bg-gray-50"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSave(book.id)}
                              disabled={saving}
                              className="text-xs px-3 py-1.5 rounded-md flex items-center gap-1 text-white disabled:opacity-50"
                              style={{ background: "#6aa193" }}
                            >
                              {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                              Save
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => startEditing(book)}
                            className="text-xs px-3 py-1.5 rounded-md border flex items-center gap-1 ml-auto transition-colors"
                            style={{ borderColor: "rgba(110,80,40,0.2)", color: "#4a2c17", background: "#fdf5e6" }}
                          >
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
