package com.beacon.beaconuser.controller;

import com.beacon.beaconuser.dto.NoteResDto;
import com.beacon.beaconuser.dto.NotesReqDto;
import com.beacon.beaconuser.dto.NotesView;
import com.beacon.beaconuser.mapper.UserInfoMapper;
import com.beacon.beaconuser.service.IUserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/note")
@RequiredArgsConstructor
public class NotesController {
    private final IUserService iUserService;

    @PostMapping(value = "/",version = "1.0")
    public ResponseEntity<?> ModifyNote(@RequestBody @Valid NotesReqDto notesReqDto,
                                        @AuthenticationPrincipal Jwt jwt){
        String keycloakId = jwt.getClaims().get("sub").toString();
        return ResponseEntity.status(HttpStatus.OK).body(iUserService.modifyNotes(keycloakId,notesReqDto));
    }

    @DeleteMapping(value = "/{problemId}",version = "1.0")
    public void clearNote(@PathVariable @Min(0) @Max(1000) Long problemId, @AuthenticationPrincipal Jwt jwt){
        iUserService.removeNote(problemId,jwt.getClaims().get("sub").toString());
        return;
    }

    @GetMapping(value = "/mynotes",version = "1.0")
    public List<NotesView> getAllMyNote(@AuthenticationPrincipal Jwt jwt,
                                        @RequestParam(value = "pageNo",defaultValue = "0") int pageNo,
                                        @RequestParam(value = "pageLimit",defaultValue = "10") int pageLimit){
        log.info("MY_NOTES claims: {}", jwt.getClaims());
        return iUserService.getAllMyNotes(jwt.getClaims().get("sub").toString(),pageNo,pageLimit);
    }

    @GetMapping(value = "/{problemId}",version = "1.0")
    public NoteResDto getNoteofProblem(@PathVariable @Min(0) @Max(1000) Long problemId, @AuthenticationPrincipal Jwt jwt){
        return iUserService.getNoteForProblem(problemId,jwt.getClaims().get("sub").toString());
    }



}
