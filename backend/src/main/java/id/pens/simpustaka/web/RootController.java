package id.pens.simpustaka.web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Controller untuk menangani rute root (/) dan (/api).
 * Memberikan informasi status backend dan daftar endpoint yang tersedia.
 */
@RestController
public class RootController {

    @GetMapping({"/", "/api", "/api/"})
    public Map<String, Object> index() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", "UP");
        response.put("app", "SIMPustaka");
        response.put("description", "Sistem Informasi Manajemen Perpustakaan - Backend REST API");
        response.put("version", "1.0.0");
        response.put("message", "Backend Java (Spring Boot) aktif dan siap melayani permintaan.");

        Map<String, String> endpoints = new LinkedHashMap<>();
        endpoints.put("dashboard_stats", "/api/dashboard/stats");
        endpoints.put("books", "/api/books");
        endpoints.put("members", "/api/members");
        endpoints.put("member_rules", "/api/members/rules");
        endpoints.put("loans", "/api/loans");
        response.put("endpoints", endpoints);

        response.put("frontend", "http://localhost:5174");
        return response;
    }
}
