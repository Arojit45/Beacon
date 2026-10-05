package com.beacon.beaconuser.audit;

import org.springframework.data.domain.AuditorAware;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component("auditorawareimpl")
public class AuditImplementation implements AuditorAware<String> {

    @Override
    public Optional<String> getCurrentAuditor() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        System.out.println("Authorization"+authentication);
        if(authentication==null||!authentication.isAuthenticated()) return Optional.empty();
        return Optional.of(authentication.getName());
    }
}
