import { db } from './firebase-config.js';
import { 
    collection, 
    addDoc, 
    getDocs, 
    doc, 
    updateDoc, 
    deleteDoc, 
    onSnapshot 
} from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";

const booksCollection = collection(db, "books");
const bookCards = document.getElementById('bookCards');
const addBookForm = document.getElementById('addBookForm');

const dummyBooks = [
    { title: "The Great Gatsby", author: "F. Scott Fitzgerald", price: 10.99, coverImageURL: "https://via.placeholder.com/300/A00000/FFFFFF?text=Gatsby" },
    { title: "To Kill a Mockingbird", author: "Harper Lee", price: 12.50, coverImageURL: "https://via.placeholder.com/300/00A000/FFFFFF?text=Mockingbird" },
    { title: "1984", author: "George Orwell", price: 9.99, coverImageURL: "https://via.placeholder.com/300/0000A0/FFFFFF?text=1984" },
    { title: "Pride and Prejudice", author: "Jane Austen", price: 8.75, coverImageURL: "https://via.placeholder.com/300/A0A000/FFFFFF?text=Pride" },
    { title: "Moby Dick", author: "Herman Melville", price: 11.25, coverImageURL: "https://via.placeholder.com/300/00A0A0/FFFFFF?text=Moby+Dick" },
    { title: "War and Peace", author: "Leo Tolstoy", price: 15.00, coverImageURL: "https://via.placeholder.com/300/A000A0/FFFFFF?text=War+Peace" }
];

async function addDummyBooks() {
    const snapshot = await getDocs(booksCollection);
    if (snapshot.empty) {
        console.log("Adding dummy books...");
        for (const book of dummyBooks) {
            await addDoc(booksCollection, book);
        }
    }
}

function renderBooks(books) {
    bookCards.innerHTML = '';
    books.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <img src="${book.coverImageURL}" alt="Cover of ${book.title}">
            <div class="card-content">
                <h3>${book.title}</h3>
                <p><strong>Author:</strong> ${book.author}</p>
                <p><strong>Price:</strong> $${book.price}</p>
                <div class="card-actions">
                    <button class="update-btn" data-id="${book.id}">Update Author</button>
                    <button class="delete-btn" data-id="${book.id}">Delete</button>
                    <button class="details-btn" data-id="${book.id}">View Details</button>
                </div>
            </div>
        `;
        bookCards.appendChild(card);
    });
}

function subscribeToBooks() {
    onSnapshot(booksCollection, (snapshot) => {
        const books = [];
        snapshot.forEach(doc => {
            books.push({ id: doc.id, ...doc.data() });
        });
        renderBooks(books);
    }, (error) => {
        console.error("Error fetching documents:", error);
    });
}

addBookForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const newBook = {
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        price: parseFloat(document.getElementById('price').value),
        coverImageURL: document.getElementById('coverImageURL').value,
    };

    try {
        await addDoc(booksCollection, newBook);
        addBookForm.reset();
        alert('Book added successfully!');
    } catch (e) {
        console.error("Error adding document: ", e);
    }
});

bookCards.addEventListener('click', async (e) => {
    const id = e.target.dataset.id;
    if (!id) return;
    const bookDoc = doc(db, "books", id);

    if (e.target.classList.contains('update-btn')) {
        const newAuthor = prompt("Enter new author name:");
        if (newAuthor && newAuthor.trim() !== "") {
            try {
                await updateDoc(bookDoc, { author: newAuthor.trim() });
                alert('Author updated successfully!');
            } catch (error) {
                console.error("Error updating document: ", error);
            }
        }
    }

    else if (e.target.classList.contains('delete-btn')) {
        if (confirm("Are you sure you want to delete this book?")) {
            try {
                await deleteDoc(bookDoc);
                alert('Book deleted successfully!');
            } catch (error) {
                console.error("Error deleting document: ", error);
            }
        }
    }

    else if (e.target.classList.contains('details-btn')) {
        const allBooks = [];
        const snapshot = await getDocs(booksCollection);
        snapshot.forEach(d => allBooks.push({ id: d.id, ...d.data() }));
        const book = allBooks.find(b => b.id === id);

        if (book) {
            document.getElementById('modalDetails').innerHTML = `
                <h2>${book.title}</h2>
                <p><strong>Author:</strong> ${book.author}</p>
                <p><strong>Price:</strong> $${book.price}</p>
                <p><strong>Image URL:</strong> ${book.coverImageURL}</p>
                <img src="${book.coverImageURL}" alt="Cover" style="width:100px; height:auto;">
            `;
            document.getElementById('modal').style.display = 'block';
        }
    }
});

document.querySelector('.close-button').addEventListener('click', () => {
    document.getElementById('modal').style.display = 'none';
});

window.onclick = function(event) {
    const modal = document.getElementById('modal');
    if (event.target == modal) {
        modal.style.display = "none";
    }
}


document.addEventListener('DOMContentLoaded', () => {
    addDummyBooks(); 
    subscribeToBooks(); 
});