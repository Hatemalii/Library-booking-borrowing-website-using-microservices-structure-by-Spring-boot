import React, { createContext, useContext, useState, ReactNode } from "react";
import {
  User,
  Book,
  Loan,
  Fine,
  Purchase,
  USERS,
  BOOKS,
  LOANS,
  FINES,
  PURCHASES,
} from "../data/mockData";

interface AppContextType {
  currentUser: User | null;
  users: User[];
  books: Book[];
  loans: Loan[];
  fines: Fine[];
  purchases: Purchase[];
  login: (email: string, password: string) => boolean;
  logout: () => void;
  register: (name: string, email: string, password: string) => boolean;
  borrowBook: (bookId: string) => void;
  returnBook: (loanId: string) => void;
  renewBook: (loanId: string) => void;
  buyBook: (bookId: string) => void;
  payFine: (fineId: string) => void;
  addBook: (book: Omit<Book, "id" | "totalBorrowCount">) => void;
  issueManualFine: (userId: string, reason: string, amount: number) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(USERS);
  const [books, setBooks] = useState<Book[]>(BOOKS);
  const [loans, setLoans] = useState<Loan[]>(LOANS);
  const [fines, setFines] = useState<Fine[]>(FINES);
  const [purchases, setPurchases] = useState<Purchase[]>(PURCHASES);

  const login = (email: string, _password: string): boolean => {
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => setCurrentUser(null);

  const register = (name: string, email: string, _password: string): boolean => {
    const exists = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) return false;
    const newUser: User = {
      id: `u${users.length + 1}`,
      name,
      email,
      role: "member",
      memberSince: new Date().toISOString().split("T")[0],
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    return true;
  };

  const borrowBook = (bookId: string) => {
    if (!currentUser) return;
    const book = books.find((b) => b.id === bookId);
    if (!book || book.borrowStock <= 0) return;

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const newLoan: Loan = {
      id: `l${loans.length + 1}`,
      bookId,
      userId: currentUser.id,
      borrowedDate: new Date().toISOString().split("T")[0],
      dueDate: dueDate.toISOString().split("T")[0],
      status: "active",
      renewCount: 0,
    };

    setLoans((prev) => [...prev, newLoan]);
    setBooks((prev) =>
      prev.map((b) =>
        b.id === bookId
          ? { ...b, borrowStock: b.borrowStock - 1, totalBorrowCount: b.totalBorrowCount + 1 }
          : b
      )
    );
  };

  const returnBook = (loanId: string) => {
    const loan = loans.find((l) => l.id === loanId);
    if (!loan) return;

    setLoans((prev) =>
      prev.map((l) =>
        l.id === loanId
          ? { ...l, status: "returned", returnedDate: new Date().toISOString().split("T")[0] }
          : l
      )
    );
    setBooks((prev) =>
      prev.map((b) =>
        b.id === loan.bookId ? { ...b, borrowStock: b.borrowStock + 1 } : b
      )
    );
  };

  const renewBook = (loanId: string) => {
    const loan = loans.find((l) => l.id === loanId);
    if (!loan || loan.renewCount >= 2) return;

    const newDue = new Date(loan.dueDate);
    newDue.setDate(newDue.getDate() + 14);

    setLoans((prev) =>
      prev.map((l) =>
        l.id === loanId
          ? {
              ...l,
              dueDate: newDue.toISOString().split("T")[0],
              renewCount: l.renewCount + 1,
              status: "active",
            }
          : l
      )
    );
  };

  const buyBook = (bookId: string) => {
    if (!currentUser) return;
    const book = books.find((b) => b.id === bookId);
    if (!book || book.purchaseStock <= 0) return;

    const newPurchase: Purchase = {
      id: `p${purchases.length + 1}`,
      bookId,
      userId: currentUser.id,
      purchaseDate: new Date().toISOString().split("T")[0],
      amount: book.purchasePrice,
    };

    setPurchases((prev) => [...prev, newPurchase]);
    setBooks((prev) =>
      prev.map((b) =>
        b.id === bookId ? { ...b, purchaseStock: b.purchaseStock - 1 } : b
      )
    );
  };

  const payFine = (fineId: string) => {
    setFines((prev) =>
      prev.map((f) =>
        f.id === fineId
          ? { ...f, status: "paid", paidDate: new Date().toISOString().split("T")[0] }
          : f
      )
    );
  };

  const addBook = (bookData: Omit<Book, "id" | "totalBorrowCount">) => {
    const newBook: Book = {
      ...bookData,
      id: `b${books.length + 1}`,
      totalBorrowCount: 0,
    };
    setBooks((prev) => [...prev, newBook]);
  };

  const issueManualFine = (userId: string, reason: string, amount: number) => {
    const newFine: Fine = {
      id: `f${fines.length + 1}`,
      userId,
      reason,
      amount,
      issuedDate: new Date().toISOString().split("T")[0],
      status: "unpaid",
    };
    setFines((prev) => [...prev, newFine]);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        books,
        loans,
        fines,
        purchases,
        login,
        logout,
        register,
        borrowBook,
        returnBook,
        renewBook,
        buyBook,
        payFine,
        addBook,
        issueManualFine,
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
