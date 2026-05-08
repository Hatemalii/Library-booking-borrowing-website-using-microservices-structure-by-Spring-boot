package com.library.common.aspect;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Aspect
@Component
@Slf4j
public class AuditAspect {

    @Pointcut("execution(* com.library..*Service.*(..))")
    public void allServiceMethods() {}

    @Around("allServiceMethods()")
    public Object auditLog(ProceedingJoinPoint joinPoint) throws Throwable {
        String method = joinPoint.getSignature().toShortString();
        String caller = resolveCaller();
        long start    = System.currentTimeMillis();

        log.info("[AUDIT] START | user={} | method={}", caller, method);

        try {
            Object result = joinPoint.proceed();
            long elapsed  = System.currentTimeMillis() - start;
            log.info("[AUDIT] OK    | user={} | method={} | {}ms", caller, method, elapsed);
            return result;
        } catch (Exception ex) {
            long elapsed = System.currentTimeMillis() - start;
            log.error("[AUDIT] ERROR | user={} | method={} | {}ms | ex={}",
                    caller, method, elapsed, ex.getMessage());
            throw ex;
        }
    }

    private String resolveCaller() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            return auth.getName();
        }
        return "anonymous";
    }
}