package id.pens.simpustaka.data;

import id.pens.simpustaka.domain.Book;
import id.pens.simpustaka.domain.Loan;
import id.pens.simpustaka.domain.Member;

import java.util.List;

public interface DataManager {

    /** Menyimpan seluruh data buku, anggota, dan transaksi secara permanen. */
    void saveData(List<Book> books, List<Member> members, List<Loan> loans);

    /**
     * Membaca kembali data yang tersimpan; mengembalikan data kosong bila belum ada
     * berkas.
     */
    LibrarySnapshot loadData();
}
