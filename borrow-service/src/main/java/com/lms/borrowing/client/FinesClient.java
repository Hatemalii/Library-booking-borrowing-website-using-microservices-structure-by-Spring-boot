package com.lms.borrowing.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "fines-service")
public interface FinesClient {

    @PostMapping("/fines/internal/issue")
    Void issueFine(@RequestBody FineRequest request);
}
