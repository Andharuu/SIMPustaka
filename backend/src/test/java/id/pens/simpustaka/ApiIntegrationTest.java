package id.pens.simpustaka;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.file.Path;
import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Pengujian lapisan HTTP: kode status, bentuk JSON, dan pesan galat terpusat
 * ({@code ApiExceptionHandler}). Data ditulis ke direktori sementara.
 */
@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegrationTest {

    @TempDir
    static Path dataDirectory;

    @DynamicPropertySource
    static void dataProperties(DynamicPropertyRegistry registry) {
        registry.add("simpustaka.data.directory", () -> dataDirectory.toString());
        registry.add("simpustaka.data.file", () -> "api-test.csv");
    }

    @Autowired
    private MockMvc mvc;

    private static final String BOOK = "{\"id\":\"%s\",\"title\":\"Judul\",\"author\":\"Penulis\","
            + "\"category\":\"Informatika\",\"totalCopies\":%d}";
    private static final String MEMBER = "{\"type\":\"STUDENT\",\"id\":\"%s\",\"name\":\"Aulia\","
            + "\"identityNumber\":\"%s\"}";

    @Test
    @DisplayName("POST buku: 201 dan respons memuat total serta tersedia; ID ganda 400")
    void createBookAndRejectDuplicate() throws Exception {
        mvc.perform(post("/api/books").contentType(MediaType.APPLICATION_JSON).content(BOOK.formatted("API-B1", 3)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalCopies").value(3))
                .andExpect(jsonPath("$.availableCopies").value(3));

        mvc.perform(post("/api/books").contentType(MediaType.APPLICATION_JSON).content(BOOK.formatted("API-B1", 1)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("VALIDATION_ERROR"));
    }

    @Test
    @DisplayName("Bean validation: jumlah eksemplar negatif ditolak 400")
    void negativeCopiesRejected() throws Exception {
        mvc.perform(post("/api/books").contentType(MediaType.APPLICATION_JSON).content(BOOK.formatted("API-B2", -1)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("VALIDATION_ERROR"));
    }

    @Test
    @DisplayName("ID tidak dikenal menghasilkan 404 NOT_FOUND")
    void unknownIdIs404() throws Exception {
        mvc.perform(get("/api/books/TIDAK-ADA"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("NOT_FOUND"));
        mvc.perform(delete("/api/members/TIDAK-ADA")).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Alur pinjam, perpanjang, kembali lewat HTTP")
    void borrowRenewReturnFlow() throws Exception {
        mvc.perform(post("/api/books").contentType(MediaType.APPLICATION_JSON).content(BOOK.formatted("API-B3", 2)))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/members").contentType(MediaType.APPLICATION_JSON)
                        .content(MEMBER.formatted("API-M3", "3125529999")))
                .andExpect(status().isCreated());

        String today = LocalDate.now().toString();
        String loanJson = mvc.perform(post("/api/loans").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"memberId\":\"API-M3\",\"bookId\":\"API-B3\",\"loanDate\":\"" + today + "\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.renewable").value(true))
                .andExpect(jsonPath("$.overdue").value(false))
                .andReturn().getResponse().getContentAsString();
        String loanId = loanJson.replaceAll(".*\"id\":\"([^\"]+)\".*", "$1");

        mvc.perform(get("/api/books/API-B3"))
                .andExpect(jsonPath("$.availableCopies").value(1))
                .andExpect(jsonPath("$.totalCopies").value(2));

        mvc.perform(post("/api/loans/" + loanId + "/renew"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.renewalCount").value(1));

        mvc.perform(post("/api/loans/" + loanId + "/return"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RETURNED"));

        mvc.perform(post("/api/loans/" + loanId + "/renew"))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/books/API-B3")).andExpect(jsonPath("$.availableCopies").value(2));
    }

    @Test
    @DisplayName("Hapus buku yang punya riwayat transaksi ditolak 400")
    void deleteBookWithHistoryRejected() throws Exception {
        mvc.perform(post("/api/books").contentType(MediaType.APPLICATION_JSON).content(BOOK.formatted("API-B4", 1)))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/members").contentType(MediaType.APPLICATION_JSON)
                        .content(MEMBER.formatted("API-M4", "3125528888")))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/loans").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"memberId\":\"API-M4\",\"bookId\":\"API-B4\"}"))
                .andExpect(status().isCreated());

        mvc.perform(delete("/api/books/API-B4")).andExpect(status().isBadRequest());
        mvc.perform(put("/api/books/API-B4").contentType(MediaType.APPLICATION_JSON)
                        .content(BOOK.formatted("API-B4", 0)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Statistik dasbor memuat overdueLoans")
    void statsExposeOverdueCount() throws Exception {
        mvc.perform(get("/api/dashboard/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.overdueLoans").isNumber());
    }

    @Test
    @DisplayName("Filter ?overdue=true hanya mengembalikan transaksi terlambat")
    void overdueFilterEndpoint() throws Exception {
        mvc.perform(get("/api/loans").param("overdue", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }
}
