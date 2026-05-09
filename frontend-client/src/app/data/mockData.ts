export type UserRole = "member" | "librarian" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  memberSince: string;
}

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

export const USERS: User[] = [
  {
    id: "u1",
    name: "Eleanor Hartwell",
    email: "eleanor@arcadia.lib",
    role: "member",
    memberSince: "2022-03-15",
  },
  {
    id: "u2",
    name: "James Whitmore",
    email: "james@arcadia.lib",
    role: "librarian",
    memberSince: "2019-08-01",
  },
  {
    id: "u3",
    name: "Victoria Ashford",
    email: "victoria@arcadia.lib",
    role: "admin",
    memberSince: "2018-01-10",
  },
  {
    id: "u4",
    name: "Arthur Pemberton",
    email: "arthur@arcadia.lib",
    role: "member",
    memberSince: "2023-06-20",
  },
  {
    id: "u5",
    name: "Clara Davenport",
    email: "clara@arcadia.lib",
    role: "member",
    memberSince: "2021-11-05",
  },
];

export const BOOKS: Book[] = [
  {
    id: "b1",
    isbn: "978-0-06-112008-4",
    title: "The Ember of Forgotten Worlds",
    author: "Sylvia Crane",
    genre: ["Fantasy", "Adventure"],
    description:
      "A sweeping tale of ancient magic and forgotten empires, where a young cartographer discovers maps that lead not to lands, but to memories.",
    coverUrl:
      "https://images.unsplash.com/photo-1649434471598-c84bd6aa3ded?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&q=80",
    borrowStock: 3,
    purchaseStock: 7,
    purchasePrice: 18.99,
    totalBorrowCount: 142,
  },
  {
    id: "b2",
    isbn: "978-0-14-028329-7",
    title: "Beneath a Starless Sky",
    author: "R. Montgomery Cross",
    genre: ["Sci-Fi", "Thriller"],
    description:
      "In a future where the sun has dimmed, one scientist races against time to decode an alien signal that may hold the key to reigniting a dying star.",
    coverUrl:
      "https://images.unsplash.com/photo-1679329614246-f099ba78c6aa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&q=80",
    borrowStock: 1,
    purchaseStock: 4,
    purchasePrice: 22.5,
    totalBorrowCount: 89,
  },
  {
    id: "b3",
    isbn: "978-0-7432-7356-5",
    title: "The Portrait of Silence",
    author: "Isabelle Fontaine",
    genre: ["Mystery", "Historical"],
    description:
      "When a renowned portrait vanishes from a Venetian palazzo, art detective Marco Ricci must untangle centuries of secrets buried beneath layers of oil and gilt.",
    coverUrl:
      "https://images.unsplash.com/photo-1591163090072-117b6255310b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&q=80",
    borrowStock: 0,
    purchaseStock: 2,
    purchasePrice: 16.75,
    totalBorrowCount: 203,
  },
  {
    id: "b4",
    isbn: "978-0-679-72020-1",
    title: "Letters to an Autumn Shore",
    author: "Clara Nightingale",
    genre: ["Romance", "Literary Fiction"],
    description:
      "Two strangers exchange letters through a message-in-a-bottle found on opposite ends of the world, falling in love across ink, paper, and the vast, indifferent sea.",
    coverUrl:
      "https://images.unsplash.com/photo-1771576741909-d0bf6f60fb05?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&q=80",
    borrowStock: 5,
    purchaseStock: 10,
    purchasePrice: 14.99,
    totalBorrowCount: 317,
  },
  {
    id: "b5",
    isbn: "978-0-385-49081-5",
    title: "The Cartographer's Oath",
    author: "Edmund Voss",
    genre: ["Historical Fiction", "Adventure"],
    description:
      "Set in the age of sail, a gifted mapmaker vows to chart the unmapped corners of the earth — even if it costs him everything he holds dear.",
    coverUrl:
      "https://images.unsplash.com/photo-1763768861268-cb6b54173dbf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&q=80",
    borrowStock: 2,
    purchaseStock: 5,
    purchasePrice: 19.99,
    totalBorrowCount: 76,
  },
  {
    id: "b6",
    isbn: "978-0-06-093546-9",
    title: "Echoes of the Ivory Court",
    author: "Thomas Blackwell",
    genre: ["History", "Biography"],
    description:
      "A meticulous account of the secret diplomatic networks that shaped the fate of empires during the turbulent 18th century European courts.",
    coverUrl:
      "https://images.unsplash.com/photo-1769963121626-7f1885db412c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&q=80",
    borrowStock: 4,
    purchaseStock: 6,
    purchasePrice: 28.0,
    totalBorrowCount: 54,
  },
  {
    id: "b7",
    isbn: "978-0-14-310649-9",
    title: "The Weight of Pages",
    author: "Marguerite Holloway",
    genre: ["Philosophy", "Literary Fiction"],
    description:
      "A meditation on time, memory, and the strange persistence of stories — told through the lives of five generations who share one beloved, battered novel.",
    coverUrl:
      "https://images.unsplash.com/photo-1519304520401-239e2a56a1aa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&q=80",
    borrowStock: 2,
    purchaseStock: 3,
    purchasePrice: 17.5,
    totalBorrowCount: 128,
  },
  {
    id: "b8",
    isbn: "978-0-312-42603-0",
    title: "A Covenant of Ashes",
    author: "Nora Blackthorn",
    genre: ["Fantasy", "Dark Fiction"],
    description:
      "In a world where deals with ancient spirits bind generations, one girl must break a covenant that has kept her family safe — and imprisoned — for a hundred years.",
    coverUrl:
      "https://images.unsplash.com/photo-1759731224815-87d2706c076c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&q=80",
    borrowStock: 3,
    purchaseStock: 8,
    purchasePrice: 21.0,
    totalBorrowCount: 191,
  },
];

export const LOANS: Loan[] = [
  {
    id: "l1",
    bookId: "b1",
    userId: "u1",
    borrowedDate: "2026-04-20",
    dueDate: "2026-05-04",
    status: "overdue",
    renewCount: 0,
  },
  {
    id: "l2",
    bookId: "b4",
    userId: "u1",
    borrowedDate: "2026-04-28",
    dueDate: "2026-05-12",
    status: "active",
    renewCount: 1,
  },
  {
    id: "l3",
    bookId: "b7",
    userId: "u1",
    borrowedDate: "2026-05-01",
    dueDate: "2026-05-15",
    status: "active",
    renewCount: 0,
  },
  {
    id: "l4",
    bookId: "b2",
    userId: "u4",
    borrowedDate: "2026-04-10",
    dueDate: "2026-04-24",
    status: "overdue",
    renewCount: 0,
  },
  {
    id: "l5",
    bookId: "b5",
    userId: "u5",
    borrowedDate: "2026-04-15",
    dueDate: "2026-04-29",
    status: "overdue",
    renewCount: 0,
  },
  {
    id: "l6",
    bookId: "b3",
    userId: "u1",
    borrowedDate: "2026-03-01",
    dueDate: "2026-03-15",
    returnedDate: "2026-03-14",
    status: "returned",
    renewCount: 0,
  },
];

export const FINES: Fine[] = [
  {
    id: "f1",
    userId: "u1",
    loanId: "l1",
    reason: "Overdue Return — The Ember of Forgotten Worlds",
    amount: 2.5,
    issuedDate: "2026-05-05",
    status: "unpaid",
  },
  {
    id: "f2",
    userId: "u1",
    loanId: "l6",
    reason: "Damaged Cover — The Portrait of Silence",
    amount: 5.0,
    issuedDate: "2026-03-15",
    paidDate: "2026-03-20",
    status: "paid",
  },
  {
    id: "f3",
    userId: "u1",
    reason: "Lost Bookmark — The Weight of Pages",
    amount: 1.0,
    issuedDate: "2026-02-10",
    paidDate: "2026-02-12",
    status: "paid",
  },
];

export const PURCHASES: Purchase[] = [
  {
    id: "p1",
    bookId: "b5",
    userId: "u1",
    purchaseDate: "2026-04-15",
    amount: 19.99,
  },
  {
    id: "p2",
    bookId: "b6",
    userId: "u1",
    purchaseDate: "2026-03-22",
    amount: 28.0,
  },
  {
    id: "p3",
    bookId: "b8",
    userId: "u1",
    purchaseDate: "2026-02-05",
    amount: 21.0,
  },
];
