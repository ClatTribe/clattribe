const OPEN_FOR_STUDENTS = true;
const BOOK_COURSES = []; // course ids that include the books. Empty: every course does
const CHAPTERS_A_DAY = 40; // different chapters one student can open in a day: plenty to study, too few to copy the shelf
const COVER_VERSION = 2; 

const BOOKS = [
  { id: "clat-legal", title: "CLAT Legal Reasoning Starter", subject: "Legal Reasoning" },
].map((b) => ({ ...b, cover: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/books/${b.id}.jpg?v=${COVER_VERSION}` }));
const bookOf = (id) => BOOKS.find((b) => b.id === id) || null;

module.exports = { OPEN_FOR_STUDENTS, BOOK_COURSES, CHAPTERS_A_DAY, BOOKS, bookOf };
