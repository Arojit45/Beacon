package com.beacon.beaconuser.controller;

import com.beacon.beaconuser.mapper.UserInfoMapper;
import com.beacon.beaconuser.service.IUserService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/bookmark")
@RequiredArgsConstructor
public class BookMarkController {
    private final IUserService iUserService;

    @PostMapping(value = "/{problemId:\\d}",version = "1.0")
    public ResponseEntity<?> createBookmarkForThisProblem(@PathVariable @Min(0) @Max(1000) Long problemId, @AuthenticationPrincipal Jwt jwt){
        String keycloakId = jwt.getClaims().get("sub").toString();
        return ResponseEntity.status(HttpStatus.CREATED).body(iUserService.addBookmark(problemId,keycloakId));
    }
    @GetMapping(value = "/{problemId:\\d+}",version = "1.0")
    public ResponseEntity<?> getBookmarkOfProblem(@PathVariable @Min(0) @Max(1000) Long problemId,@AuthenticationPrincipal Jwt jwt){
        String keycloakId = jwt.getClaims().get("sub").toString();
        return ResponseEntity.status(HttpStatus.OK).body(iUserService.checkProblem(problemId,keycloakId));
    }
    @GetMapping(value = "/all/{problemIds:\\d+}",version = "1.0")
    public ResponseEntity<?> getBookmarkOfAllProblem(@PathVariable List<Long> problemIds, @AuthenticationPrincipal Jwt jwt){
        String keycloakId = jwt.getClaims().get("sub").toString();
        return ResponseEntity.status(HttpStatus.OK).body(iUserService.all_problem_booking_status(problemIds,keycloakId));
    }
    @DeleteMapping(value = "/{problemId:\\d+}",version = "1.0")
    public ResponseEntity<?> deleteBookmark(@PathVariable @Min(0) @Max(1000) Long problemId,@AuthenticationPrincipal Jwt jwt){
        String keycloakId = jwt.getClaims().get("sub").toString();
        return ResponseEntity.status(HttpStatus.OK).body(iUserService.removeBookmark(problemId,keycloakId));
    }
    @GetMapping(value = "/view/",version = "1.0")
    public ResponseEntity<?> getBookmarkPageView(@AuthenticationPrincipal Jwt jwt,
                                                 @RequestParam(required = false,defaultValue = "0") int pageNo,
                                                 @RequestParam(required = false,defaultValue = "10") int pageLimit){
        String userId = jwt.getClaims().get("sub").toString();
        return ResponseEntity.status(HttpStatus.OK).body(iUserService.getAllBookMarkProblems(userId,pageLimit,pageNo));
    }


}
