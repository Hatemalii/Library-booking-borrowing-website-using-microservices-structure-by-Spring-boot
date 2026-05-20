import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { apiClient } from "../../api/client";
import {
  loginRequest,
  registerRequest,
  decodeToken,
  CurrentUser,
} from "../../api/auth";

// ─── Types ──────────────────────────────────────────────────────────────────

export type UserRole = "MEMBER" | "LIBRARIAN" | "ADMIN";

export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  genre: string[];
  description: string;
  coverUrl: string;
  borrowStock: number;
  purchaseStock: number;
  purchasePrice: number;
  totalBorrowCount: number;
}

export interface Loan {
  id: string;
  bookId: string;
  userId: string;
  borrowedDate: string;
  dueDate: string;
  returnedDate?: string;
  status: "active" | "overdue" | "returned";
  renewCount: number;
}

export interface Fine {
  id: string;
  userId: string;
  loanId?: string;
  reason: string;
  amount: number;
  issuedDate: string;
  paidDate?: string;
  status: "paid" | "unpaid";
}

export interface Purchase {
  id: string;
  bookId: string;
  userId: string;
  purchaseDate: string;
  amount: number;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// ─── Context Shape ───────────────────────────────────────────────────────────

interface AppContextType {
  currentUser: CurrentUser | null;
  books: Book[];
  loans: Loan[];
  fines: Fine[];
  purchases: Purchase[];
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  register: (firstName: string, lastName: string, email: string, password: string) => Promise<boolean>;
  borrowBook: (bookId: string) => Promise<void>;
  returnBook: (loanId: string) => Promise<void>;
  renewBook: (loanId: string) => Promise<void>;
  buyBook: (bookId: string) => Promise<void>;
  payFine: (fineId: string) => Promise<void>;
  addBook: (book: Omit<Book, "id" | "totalBorrowCount">) => Promise<void>;
  updateBook: (id: string, book: Omit<Book, "id" | "totalBorrowCount">) => Promise<void>;
  lookupIsbn: (isbn: string) => Promise<Partial<Book> | null>;
  issueManualFine: (userId: string, reason: string, amount: number) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  refreshData: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

// ─── Helper: map backend snake_case → frontend camelCase ────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapBook(b: any): Book {
  return {
    id: String(b.id),
    isbn: b.isbn ?? "",
    title: b.title ?? "",
    author: b.author?.name ?? b.authorName ?? "",
    genre: b.genres?.map((g: any) => g.name) ?? [],
    description: b.description ?? "",
    coverUrl: b.coverUrl ?? "",
    borrowStock: b.borrowStock ?? 0,
    purchaseStock: b.purchaseStock ?? 0,
    purchasePrice: b.price ?? 0,
    totalBorrowCount: b.totalBorrowCount ?? 0,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapLoan(l: any): Loan {
  return {
    id: String(l.id),
    bookId: String(l.bookId),
    userId: String(l.memberId ?? l.userId),
    borrowedDate: l.borrowDate ?? l.borrowedDate ?? "",
    dueDate: l.dueDate ?? "",
    returnedDate: l.returnDate ?? l.returnedDate,
    status: l.status?.toLowerCase() ?? "active",
    renewCount: l.renewed ? 1 : 0,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapFine(f: any): Fine {
  return {
    id: String(f.id),
    userId: String(f.memberId ?? f.userId),
    loanId: f.loanId ? String(f.loanId) : undefined,
    reason: f.reason ?? "",
    amount: f.amount ?? 0,
    issuedDate: f.issuedDate ?? "",
    paidDate: f.paidDate,
    status: f.paid ? "paid" : "unpaid",
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapNotification(n: any): Notification {
  return {
    id: String(n.id),
    userId: String(n.userId),
    type: n.type ?? "",
    title: n.title ?? "",
    message: n.message ?? "",
    read: n.read ?? false,
    createdAt: n.createdAt ?? "",
  };
}

// ─── Provider ───────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(() => {
    const token = localStorage.getItem("token");
    return token ? decodeToken(token) : null;
  });
  const [books, setBooks] = useState<Book[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [fines, setFines] = useState<Fine[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  // ── Auth-expired event (from Axios interceptor) ──────────────────────────
  useEffect(() => {
    const handler = () => {
      setCurrentUser(null);
      setLoans([]); setFines([]); setPurchases([]); setNotifications([]);
    };
    window.addEventListener("auth-expired", handler);
    return () => window.removeEventListener("auth-expired", handler);
  }, []);

  // ── Fetch public catalog ─────────────────────────────────────────────────
  const fetchBooks = useCallback(async () => {
    try {
      const res = await apiClient.get("/books");
      setBooks((res.data ?? []).map(mapBook));
    } catch { /* catalog is public, but gateway may be down */ }
  }, []);

  // ── Fetch member-scoped data ─────────────────────────────────────────────
  const fetchMyData = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const [loansRes, finesRes, notifRes] = await Promise.allSettled([
        apiClient.get("/borrows/me"),
        apiClient.get("/fines/me"),
        apiClient.get("/notifications/me?page=0&size=20"),
      ]);

      if (loansRes.status === "fulfilled")
        setLoans((loansRes.value.data ?? []).map(mapLoan));
      if (finesRes.status === "fulfilled")
        setFines((finesRes.value.data ?? []).map(mapFine));
      if (notifRes.status === "fulfilled") {
        const data = notifRes.value.data;
        const items = data?.content ?? data ?? [];
        setNotifications(items.map(mapNotification));
      }

      // Purchases: from order history
      try {
        const purchasesRes = await apiClient.get("/api/orders/my-orders");
        setPurchases((purchasesRes.data ?? []).map((o: any) => ({
          id: String(o.id),
          bookId: String(o.bookId),
          userId: String(o.memberId),
          purchaseDate: o.createdAt ?? "",
          amount: o.totalPrice ?? 0,
        })));
      } catch { /* non-critical */ }

    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  const refreshData = useCallback(() => {
    fetchBooks();
    fetchMyData();
  }, [fetchBooks, fetchMyData]);

  // Initial load
  useEffect(() => { fetchBooks(); }, [fetchBooks]);
  useEffect(() => { fetchMyData(); }, [fetchMyData]);

  // ─── Auth ────────────────────────────────────────────────────────────────

  const login = async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const data = await loginRequest(email, password);
      localStorage.setItem("token", data.token);
      const user = decodeToken(data.token);
      setCurrentUser(user);
      return { ok: true };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const msg: string = err?.response?.data?.message ?? err?.message ?? "";
      return { ok: false, error: msg };
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setCurrentUser(null);
    setLoans([]); setFines([]); setPurchases([]); setNotifications([]);
  };

  const register = async (firstName: string, lastName: string, email: string, password: string): Promise<boolean> => {
    try {
      const data = await registerRequest(firstName, lastName, email, password);
      localStorage.setItem("token", data.token);
      setCurrentUser(decodeToken(data.token));
      return true;
    } catch {
      return false;
    }
  };

  // ─── Book Actions ────────────────────────────────────────────────────────

  const borrowBook = async (bookId: string) => {
    try {
      await apiClient.post(`/borrows?bookId=${bookId}`);
    } finally {
      refreshData();
    }
  };

  const returnBook = async (loanId: string) => {
    try {
      await apiClient.post(`/borrows/${loanId}/return`);
    } finally {
      refreshData();
    }
  };

  const renewBook = async (loanId: string) => {
    try {
      await apiClient.post(`/borrows/${loanId}/renew`);
    } finally {
      refreshData();
    }
  };

  const buyBook = async (bookId: string) => {
    try {
      await apiClient.post("/api/orders", { bookId, quantity: 1 });
    } finally {
      await new Promise((resolve) => setTimeout(resolve, 500));
      refreshData();
    }
  };

  // ─── Admin / Librarian Actions ───────────────────────────────────────────

  const addBook = async (bookData: Omit<Book, "id" | "totalBorrowCount">) => {
    await apiClient.post("/books", {
      title: bookData.title,
      isbn: bookData.isbn,
      description: bookData.description,
      coverUrl: bookData.coverUrl,
      borrowStock: bookData.borrowStock,
      purchaseStock: bookData.purchaseStock,
      price: bookData.purchasePrice,
      authorName: bookData.author,
      genreNames: bookData.genre,
    });
    fetchBooks();
  };

  const updateBook = async (id: string, bookData: Omit<Book, "id" | "totalBorrowCount">) => {
    await apiClient.put(`/books/${id}`, {
      title: bookData.title,
      isbn: bookData.isbn,
      description: bookData.description,
      coverUrl: bookData.coverUrl,
      borrowStock: bookData.borrowStock,
      purchaseStock: bookData.purchaseStock,
      price: bookData.purchasePrice,
      authorName: bookData.author,
      genreNames: bookData.genre,
    });
    fetchBooks();
  };

  const lookupIsbn = async (isbn: string): Promise<Partial<Book> | null> => {
    try {
      const res = await apiClient.get(`/books/lookup/${isbn}`);
      const d = res.data;
      return {
        title: d.title,
        author: d.authorName,
        description: d.description,
        coverUrl: d.coverUrl,
        isbn: d.isbn,
      };
    } catch {
      return null;
    }
  };

  const issueManualFine = async (userId: string, reason: string, amount: number) => {
    await apiClient.post("/fines/internal/issue", { userId, loanId: null, amount, reason });
    fetchMyData();
  };

  // ─── Fine Actions ────────────────────────────────────────────────────────

  const payFine = async (fineId: string) => {
    await apiClient.patch(`/fines/${fineId}/pay`);
    fetchMyData();
  };

  // ─── Notification Actions ─────────────────────────────────────────────────

  const markNotificationRead = async (id: string) => {
    await apiClient.patch(`/notifications/${id}/read`);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = async () => {
    await apiClient.patch("/notifications/me/read-all");
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // ─── Derived ─────────────────────────────────────────────────────────────

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        books,
        loans,
        fines,
        purchases,
        notifications,
        unreadCount,
        loading,
        login,
        logout,
        register,
        borrowBook,
        returnBook,
        renewBook,
        buyBook,
        payFine,
        addBook,
        updateBook,
        lookupIsbn,
        issueManualFine,
        markNotificationRead,
        markAllNotificationsRead,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
