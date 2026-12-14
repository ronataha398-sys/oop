
// 1. Interface
interface LibraryItem {
  readonly id: number;
  title: string;
  describe(): string;
}

// 2. Book Class
class Book implements LibraryItem {
  readonly id: number;

  private static nextId = 1;
  private static totalBooks = 0;

  private _isBorrowed = false;
  private _year: number;

  constructor(
    public title: string,
    public author: string,
    year: number,
    public isbn?: string
  ) {
    this.id = Book.nextId++;
    Book.totalBooks++;

    this.year = year;
  }

  get year(): number {
    return this._year;
  }

  set year(value: number) {
    if (value < 1450 || value > new Date().getFullYear()) {
      throw new Error("Invalid book year");
    }

    this._year = value;
  }

  get isAvailable(): boolean {
    return !this._isBorrowed;
  }

  markBorrowed(): void {
    if (this._isBorrowed) {
      throw new Error("Book is already borrowed");
    }

    this._isBorrowed = true;
  }

  markReturned(): void {
    if (!this._isBorrowed) {
      throw new Error("Book is not borrowed");
    }

    this._isBorrowed = false;
  }

  describe(): string {
    const status = this.isAvailable ? "available" : "borrowed";

    return `#${this.id} ${this.title} by ${this.author} (${this.year}) - ${status}`;
  }

  static getTotalBooks(): number {
    return Book.totalBooks;
  }
}

// 3. Member Class
class Member {
  readonly memberId: number;

  private borrowed: Book[] = [];

  static readonly MAX_BOOKS = 3;

  constructor(
    memberId: number,
    public name: string
  ) {
    this.memberId = memberId;
  }

  get borrowedCount(): number {
    return this.borrowed.length;
  }

  borrowBook(book: Book): void {
    if (this.borrowed.length >= Member.MAX_BOOKS) {
      throw new Error(
        `${this.name} cannot borrow more than ${Member.MAX_BOOKS} books`
      );
    }

    this.borrowed.push(book);
    book.markBorrowed();
  }

  returnBook(bookId: number): void {
    const index = this.borrowed.findIndex(
      book => book.id === bookId
    );

    if (index === -1) {
      throw new Error("This member does not have this book");
    }

    const book = this.borrowed[index];

    if (book) {
      book.markReturned();
      this.borrowed.splice(index, 1);
    }
  }

  hasBook(bookId: number): boolean {
    return this.borrowed.some(book => book.id === bookId);
  }
}

// 4. Library Class
class Library {
  private books: Book[] = [];
  private members: Member[] = [];

  addBook(book: Book): void {
    this.books.push(book);
  }

  addMember(member: Member): void {
    this.members.push(member);
  }

  borrowBook(memberId: number, bookId: number): void {
    const member = this.members.find(
      member => member.memberId === memberId
    );

    const book = this.books.find(
      book => book.id === bookId
    );

    if (!member || !book) {
      throw new Error("Member or book not found");
    }

    if (!book.isAvailable) {
      throw new Error("Book is not available");
    }

    member.borrowBook(book);

    console.log(`${member.name} borrowed "${book.title}"`);
  }

  returnBook(memberId: number, bookId: number): void {
    const member = this.members.find(
      member => member.memberId === memberId
    );

    if (!member || !member.hasBook(bookId)) {
      throw new Error("Member or borrowed book not found");
    }

    member.returnBook(bookId);

    console.log(`${member.name} returned book #${bookId}`);
  }

  listAvailable(): Book[] {
    return this.books.filter(book => book.isAvailable);
  }
}

// 5. Main Program

const library = new Library();

// Create 4 books
const book1 = new Book("Clean Code", "Robert Martin", 2008);
const book2 = new Book("The Pragmatic Programmer", "David Thomas", 1999);
const book3 = new Book("Atomic Habits", "James Clear", 2018);
const book4 = new Book("Rich Dad Poor Dad", "Robert Kiyosaki", 1997);

// Add books
library.addBook(book1);
library.addBook(book2);
library.addBook(book3);
library.addBook(book4);

// Create 2 members
const member1 = new Member(1, "Ahmed");
const member2 = new Member(2, "Sara");

// Add members
library.addMember(member1);
library.addMember(member2);

// Display first book
console.log(book1.describe());

// Borrow 3 books
try {
  library.borrowBook(1, 1);
  library.borrowBook(1, 2);
  library.borrowBook(1, 3);
} catch (error) {
  if (error instanceof Error) {
    console.log("Error:", error.message);
  }
}

// Try to borrow a 4th book
try {
  library.borrowBook(1, 4);
} catch (error) {
  if (error instanceof Error) {
    console.log("Error:", error.message);
  }
}

// Return one book
library.returnBook(1, 2);

// Display available books
console.log("Available books:", library.listAvailable().length);

// Display total books
