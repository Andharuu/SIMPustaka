package id.pens.simpustaka.domain;

import id.pens.simpustaka.exception.ValidationException;

public class Book {

    private String id;
    private String title;
    private String author;
    private String category;
    private int totalCopies;
    private int availableCopies;

    public Book(String id, String title, String author, String category, int totalCopies) {
        this(id, title, author, category, totalCopies, totalCopies);
    }

    public Book(String id, String title, String author, String category,
            int totalCopies, int availableCopies) {
        setId(id);
        setTitle(title);
        setAuthor(author);
        setCategory(category);
        if (totalCopies < 0) {
            throw new ValidationException("Jumlah eksemplar buku tidak boleh negatif");
        }
        if (availableCopies < 0 || availableCopies > totalCopies) {
            throw new ValidationException("Eksemplar tersedia harus antara 0 dan jumlah total eksemplar");
        }
        this.totalCopies = totalCopies;
        this.availableCopies = availableCopies;
    }

    public Book(Book other) {
        this(other.id, other.title, other.author, other.category, other.totalCopies, other.availableCopies);
    }

    public String getId() {
        return id;
    }

    private void setId(String id) {
        if (id == null || id.isBlank()) {
            throw new ValidationException("ID buku wajib diisi");
        }
        this.id = id.trim();
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        if (title == null || title.isBlank()) {
            throw new ValidationException("Judul buku wajib diisi");
        }
        this.title = title.trim();
    }

    public String getAuthor() {
        return author;
    }

    public void setAuthor(String author) {
        if (author == null || author.isBlank()) {
            throw new ValidationException("Penulis buku wajib diisi");
        }
        this.author = author.trim();
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        if (category == null || category.isBlank()) {
            throw new ValidationException("Kategori buku wajib diisi");
        }
        this.category = category.trim();
    }

    public int getTotalCopies() {
        return totalCopies;
    }

    public int getAvailableCopies() {
        return availableCopies;
    }

    /** Eksemplar yang sedang dipinjam. */
    public int getBorrowedCopies() {
        return totalCopies - availableCopies;
    }

    public void setTotalCopies(int totalCopies) {
        if (totalCopies < 0) {
            throw new ValidationException("Jumlah eksemplar buku tidak boleh negatif");
        }
        int borrowed = getBorrowedCopies();
        if (totalCopies < borrowed) {
            throw new ValidationException("Jumlah eksemplar (" + totalCopies
                    + ") tidak boleh kurang dari yang sedang dipinjam (" + borrowed + ")");
        }
        this.totalCopies = totalCopies;
        this.availableCopies = totalCopies - borrowed;
    }

    public void borrowCopy() {
        if (availableCopies <= 0) {
            throw new ValidationException("Stok buku \"" + title + "\" habis, buku tidak tersedia");
        }
        this.availableCopies--;
    }

    public void returnCopy() {
        if (availableCopies >= totalCopies) {
            throw new ValidationException("Seluruh eksemplar buku \"" + title + "\" sudah ada di rak");
        }
        this.availableCopies++;
    }

    public void restoreTotalFromBorrowed(int borrowedCopies) {
        if (borrowedCopies < 0) {
            throw new ValidationException("Jumlah eksemplar dipinjam tidak boleh negatif");
        }
        this.totalCopies = availableCopies + borrowedCopies;
    }

    /** Ketersediaan buku untuk ditampilkan pada daftar katalog (FR-01). */
    public boolean isAvailable() {
        return availableCopies > 0;
    }

    public String stockLabel() {
        return isAvailable() ? "Tersedia" : "Habis";
    }

    @Override
    public String toString() {
        return "Book{id='" + id + "', title='" + title + "', author='" + author
                + "', category='" + category + "', available=" + availableCopies
                + "/" + totalCopies + '}';
    }
}
