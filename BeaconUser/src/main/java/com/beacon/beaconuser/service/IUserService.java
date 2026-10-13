package com.beacon.beaconuser.service;

import com.beacon.beaconuser.dto.*;
import io.jsonwebtoken.Jwt;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;

public interface IUserService {
    public DashboardViewDto checkUserAndSend(Map<String,String> userInfo);
    public ProfileViewDto getProfileInfo(String keycloakId);
    public void modifyProfileInfo(ProfileDto profileDto,String userKeycloakId);
    public LeaderBoardViewDto leaderBoardInfo(String userKeycloakId);
    //BookMarks
    public boolean addBookmark(Long problemId,String keycloak_userId);
    public boolean removeBookmark(Long problemId,String keycloak_userId);
    public boolean checkProblem(Long problemId,String keycloak_userId);
    public Map<Long,Boolean> all_problem_booking_status(List<Long> problemIds,String keycloak_userId);
    public List<BookMarkView> getAllBookMarkProblems(String userKeycloakId,int pageLimit,int pageNo);
    //Notes
    public NoteResDto modifyNotes(String keycloak_userId,NotesReqDto notesReqDto);
    public void removeNote(Long noteId,String userKeycloakId);
    public List<NotesView> getAllMyNotes(String keycloak_userId,int pageNo,int pageLimit);
    public NoteResDto getNoteForProblem(Long problemId,String keycloak_userId);

    //update
    public void updateUserStatistic(UserStatisticsEntityReqDto userStatisticsEntityReqDto);
    public void updateCodingActivity(UserCodingActivityReqDto userCodingActivityReqDto);
}
