package com.beacon.beaconuser.controller;

import com.beacon.beaconuser.dto.NoteResDto;
import com.beacon.beaconuser.dto.NotesView;
import com.beacon.beaconuser.mapper.UserInfoMapper;
import com.beacon.beaconuser.service.IUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/note")
@RequiredArgsConstructor
public class NotesController {
    private final UserInfoMapper userInfoMapper;
    private final IUserService iUserService;

    @PostMapping(value = "/{problemId}",version = "1.0")
    public ResponseEntity<?> ModifyNote(@PathVariable Long problemId,
                                        @RequestBody(required = false) String content,
                                        @AuthenticationPrincipal Jwt jwt){
        String note = "";
        if(content!=null) note = content;
        String keycloakId = jwt.getClaims().get("sub").toString();
        return ResponseEntity.status(HttpStatus.OK).body(iUserService.modifyNotes(problemId,keycloakId,note));
    }

    @DeleteMapping(value = "/{noteId}",version = "1.0")
    public void clearNote(@PathVariable Long noteId,@AuthenticationPrincipal Jwt jwt){
        iUserService.removeNote(noteId,jwt.getClaims().get("sub").toString());
        return;
    }

    @GetMapping(value = "/mynotes",version = "1.0")
    public List<NotesView> getAllMyNote(@AuthenticationPrincipal Jwt jwt,
                                        @RequestParam(value = "pageNo",defaultValue = "1") int pageNo,
                                        @RequestParam(value = "pageLimit",defaultValue = "10") int pageLimit){
        return iUserService.getAllMyNotes(jwt.getClaims().get("sub").toString(),pageNo,pageLimit);
    }

    @GetMapping(value = "/{problemId}",version = "1.0")
    public NoteResDto getNoteofProblem(@PathVariable Long problemId, @AuthenticationPrincipal Jwt jwt){
        return iUserService.getNoteForProblem(problemId,jwt.getClaims().get("sub").toString());
    }



}
