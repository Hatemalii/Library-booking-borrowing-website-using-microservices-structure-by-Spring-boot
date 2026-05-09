package com.library.finesservice.controller;

import com.library.finesservice.dto.FineRequest;
import com.library.finesservice.entity.Fine;
import com.library.finesservice.service.FineService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/fines")
@RequiredArgsConstructor
public class FineController {

    private final FineService fineService;

    @PostMapping("/internal/issue")
    public void issueFine(@RequestBody FineRequest request) {
        fineService.issueFine(request);
    }

    @GetMapping("/me")
    public List<Fine> getMyFines(@RequestHeader("X-User-Id") Long userId) {
        return fineService.getMyFines(userId);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @GetMapping
    public List<Fine> getAllFines() {
        return fineService.getAllFines();
    }

    @PatchMapping("/{id}/pay")
    public Fine payFine(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") Long userId,
            @RequestHeader("X-User-Role") String role) {
        return fineService.payFine(id, userId, role);
    }
}
