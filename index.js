const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');

// const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" });


const adapter = new PrismaMariaDb({
//   connectionString: "mysql://root:@localhost:3306/prisma2"
  // You can also use object form:
  host: "localhost",
  port: 3306,
  user: "root",
  password: "",
  database: "prisma2"
});
const prisma = new PrismaClient({ adapter });

async function main() {
    try {
        // Insert 3 authors with a total of 10 books (real titles)
        const existingAuthors = await prisma.author.findMany();
        if (existingAuthors.length === 0) {
            const timestamp = Date.now();
            const authorsData = [
                {
                    name: 'Jane Austen',
                    bio: 'English novelist known for realism and social commentary',
                    books: {
                        create: [
                            { title: 'Pride and Prejudice', isbn: `9780141199078-${timestamp}`, publishedAt: new Date('1813-01-28') },
                            { title: 'Sense and Sensibility', isbn: `9780141439662-${timestamp}`, publishedAt: new Date('1811-10-30') },
                            { title: 'Emma', isbn: `9780141199528-${timestamp}`, publishedAt: new Date('1815-12-23') }
                        ]
                    }
                },
                {
                    name: 'George Orwell',
                    bio: 'English novelist, essayist and critic',
                    books: {
                        create: [
                            { title: '1984', isbn: `9780451524935-${timestamp}`, publishedAt: new Date('1949-06-08') },
                            { title: 'Animal Farm', isbn: `9780451526342-${timestamp}`, publishedAt: new Date('1945-08-17') }
                        ]
                    }
                },
                {
                    name: 'J.K. Rowling',
                    bio: 'British author, best known for the Harry Potter series',
                    books: {
                        create: [
                            { title: "Harry Potter and the Philosopher's Stone", isbn: `9780747532699-${timestamp}`, publishedAt: new Date('1997-06-26') },
                            { title: "Harry Potter and the Chamber of Secrets", isbn: `9780747538486-${timestamp}`, publishedAt: new Date('1998-07-02') },
                            { title: "Harry Potter and the Prisoner of Azkaban", isbn: `9780747542155-${timestamp}`, publishedAt: new Date('1999-07-08') },
                            { title: "Harry Potter and the Goblet of Fire", isbn: `9780747546245-${timestamp}`, publishedAt: new Date('2000-07-08') },
                            { title: "Harry Potter and the Order of the Phoenix", isbn: `9780747551003-${timestamp}`, publishedAt: new Date('2003-06-21') }
                        ]
                    }
                }
            ];

            for (const a of authorsData) {
                const created = await prisma.author.create({ data: a, include: { books: true } });
                console.log('Created author:', created.name, 'with books:', created.books.map(b => b.title));
            }
        } else {
            console.log('Authors already exist in the database; skipping creation.');
        }

        // Query all authors and their books
        const authors = await prisma.author.findMany({
            include: {
                books: true
            }
        });

        console.log('Authors and their books:');
        for (const author of authors) {
            console.log(`- ${author.name} (${author.bio})`);
            for (const book of author.books) {
                console.log(`  - ${book.title} (ISBN: ${book.isbn}, Published: ${book.publishedAt.toISOString().split('T')[0]})`);
            }
        }

        //update book 9 isbn
        const updatedBook = await prisma.book.update({
            where: { id: 9 },
            data: { isbn: `9780747551003-UPDATED` }
        });
        console.log('Updated book:', updatedBook.title, 'new ISBN:', updatedBook.isbn);


    } catch (error) {
        console.log(error.message || error)
    } finally {
        await prisma.$disconnect();
    }
}

main();