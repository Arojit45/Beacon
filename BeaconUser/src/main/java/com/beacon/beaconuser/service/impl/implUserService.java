package com.beacon.beaconuser.service.impl;

import com.beacon.beaconuser.dto.*;
import com.beacon.beaconuser.entity.*;
import com.beacon.beaconuser.exception.handler.ResourceNotFoundException;
import com.beacon.beaconuser.mapper.UserInfoMapper;
import com.beacon.beaconuser.repo.*;
import com.beacon.beaconuser.service.IUserService;
import com.beacon.beaconuser.service.api.GetAccessTokenFromKeycloak;
import com.beacon.beaconuser.service.codeService_apis.CodeSpaceClient;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class implUserService implements IUserService {
    private final UserRepo userRepo;
    private final UserDBServices userDBServices;
    private final UserCodingActivityDBServices userCodingActivityDBServices;
    private final UserLoginActivityDBServices userLoginActivityDBServices;
    private final UserStatisticsDBServices userStatisticsDBServices;
    private final UserInfoMapper userInfoMapper;
    private final UserLoginActivityRepo userLoginActivityRepo;
    private final UserCodingActivityRepo userCodingActivityRepo;
    private final UserStatisticsEntityRepo userStatisticsEntityRepo;
    private final GetAccessTokenFromKeycloak getAccessTokenFromKeycloak;
    private final CodeSpaceClient codeSpaceClient;
    private final UserBookmarkRepo userBookmarkRepo;
    private final UserNoteRepo userNoteRepo;
    private final UserNoteDBService noteDBService;
    @Override
    public DashboardViewDto checkUserAndSend(Map<String, String> userInfo) {
        //choose Keycloak Because May be user change email with Keycloak
        UserEntity userEntity = userRepo.findUserEntitiesByKeycloakUserId(userInfo.get("keycloak_id"));
        if(userEntity==null){
            //create User first
           userEntity = userDBServices.saveUserentity(userInfo);
        }
        //Login
        UserLoginActivityEntity userLogin = userLoginActivityRepo.findUserLoginActivityEntityByUserIdAndActivityDate(userEntity.getId(),LocalDate.now());
        if(userLogin==null){
            UserLoginActivityEntity userLoginActivityEntity = userLoginActivityDBServices.save(userEntity.getId());
        }
        else userLoginActivityDBServices.update(userLogin.getId());
        LocalDate today = LocalDate.now();
        LocalDate monthAgo = today.withDayOfMonth(1);
        List<LocalDate> ActivityList = userCodingActivityRepo.findAllUserCodingActivityEntity(userEntity.getId(),monthAgo,today);
        UserStatisticsEntity userStatistics = userStatisticsEntityRepo.findById(userEntity.getId()).orElse(null);
        if(userStatistics==null){
            userStatistics = userStatisticsDBServices.save(userEntity.getId());
        }
        return userInfoMapper.mapToDashboardView(userEntity,ActivityList,userStatistics);
    }
    @Override
    public ProfileViewDto getProfileInfo(String keycloakId) {
        UserEntity userEntity = userRepo.findUserEntitiesByKeycloakUserId(keycloakId);
        if(userEntity==null) throw new ResourceNotFoundException("User Not found of this Id");
        //Total active days
        LocalDate today = LocalDate.now();
        LocalDate oneYearAgo = today.minusYears(1);
        //Total Active day From LoginEntity
        Integer totalActive_days = userLoginActivityRepo.countUserLoginActivityEntitiesByUserIdAndActivityDateBetween
                (userEntity.getId(),oneYearAgo,today);
        //These related To the Map where TotalActive Submission days --->From UserCodingActiveEntity
        List<ProfileSubmissionView> ActivityList = userCodingActivityRepo.findAllUserCodingActivityForSubmissionView(userEntity.getId(),oneYearAgo,today);
        UserStatisticsEntity userStatisticsEntity = userStatisticsEntityRepo.findById(userEntity.getId()).orElseThrow(() ->
                new ResourceNotFoundException(
                        "User statistics not found"
                )
        );
        String acessToken = getAccessTokenFromKeycloak.getAccessToken();
        List<TopicStatDto> list = codeSpaceClient.getTop5Topics(userEntity.getEmail(),acessToken);
        return userInfoMapper.mapToProfileViewDto(userEntity,
                userStatisticsEntity,
                list,
                ActivityList,
                totalActive_days);
    }

    @Transactional
    @Override
    public boolean addBookmark(Long problemId, String keycloak_userId) {
        UserBookmarkEntity userBook = userBookmarkRepo.findUserBookmarkEntitiesByProblemIdAndUserId(problemId,keycloak_userId);
        if(userBook!=null) throw new RuntimeException("bookMark Already present");
        userBook = new UserBookmarkEntity();
        userBook.setUserId(keycloak_userId);
        userBook.setProblemId(problemId);
        userBookmarkRepo.save(userBook);
        return true;
    }

    @Transactional
    @Override
    public boolean removeBookmark(Long problemId, String keycloak_userId) {
        UserBookmarkEntity userBook = userBookmarkRepo.findUserBookmarkEntitiesByProblemIdAndUserId(problemId,keycloak_userId);
        if(userBook==null) throw new RuntimeException("bookMark Not Found present");
        userBookmarkRepo.deleteUserBookmarkEntitiesByProblemIdAndUserId(problemId,keycloak_userId);
        return false;
    }

    @Override
    public boolean checkProblem(Long problemId, String keycloak_userId) {
        UserBookmarkEntity userBook = userBookmarkRepo.findUserBookmarkEntitiesByProblemIdAndUserId(problemId,keycloak_userId);
        return userBook != null;
    }

    @Override
    public Map<Long,Boolean> all_problem_booking_status(List<Long> problemIds, String keycloak_userId) {
        Map<Long,Boolean> map = new HashMap<>();
        //add the problem id with status false
        problemIds.forEach(res->map.put(res,false));
        List<Long> presentProblemIds = userBookmarkRepo.findBookmarkedProblemIds(keycloak_userId,problemIds);
        presentProblemIds.forEach(res->map.replace(res,true));
        return map;
    }

    @Override
    public List<BookMarkView> getAllBookMarkProblems(String userKeycloakId,int pageLimit,int pageNo) {
        UserEntity userEntity = userRepo.findUserEntitiesByKeycloakUserId(userKeycloakId);
        if(userEntity==null) throw new RuntimeException("User Not Found");
        Pageable pageable = PageRequest.of(pageNo,pageLimit);
        List<Long> problemIds = userBookmarkRepo.findUserBookmarkEntitiesByUserIdAndReturnProblemId(userKeycloakId,pageable);
        if(problemIds.isEmpty()) return List.of();
        //collect the accessToken
        String acessToken = getAccessTokenFromKeycloak.getAccessToken();
        Map<Long,InternalProblemInfoDto> resultMap = codeSpaceClient.getAllProblemsInfo(problemIds,userEntity.getEmail(),acessToken);
        System.out.println(resultMap);
        return userInfoMapper.mapToBookMarkList(resultMap,problemIds);
    }

    @Override
    public NoteResDto modifyNotes(String keycloak_userId,NotesReqDto notesReqDto) {
        UserNoteEntity userNote = userNoteRepo.findUserNoteEntitiesByUserIdAndProblemId(keycloak_userId, notesReqDto.problemId());
        if(userNote!=null){
            //update
           userNote = noteDBService.update(notesReqDto.content(),userNote.getId());
        }
        else{
            userNote = new UserNoteEntity();
            userNote.setUserId(keycloak_userId);
            userNote.setProblemId(notesReqDto.problemId());
            userNote.setContent(notesReqDto.content());
           noteDBService.save(userNote);
        }
        return new NoteResDto(userNote.getContent(),true);
    }


    @Transactional
    @Override
    public void removeNote(Long problemId,String userKeycloakId) {
       int num = userNoteRepo.deleteUserNoteEntitiesByProblemIdAndUserId(problemId,userKeycloakId);
       if(num==0) throw new ResourceNotFoundException("Note Not Found");
    }

    @Override
    public List<NotesView> getAllMyNotes(String keycloak_userId,int pageNo,int pageLimit) {
        UserEntity userEntity = userRepo.findUserEntitiesByKeycloakUserId(keycloak_userId);
        if(userEntity==null) throw new RuntimeException("User Not Found");

        Pageable pageable = PageRequest.of(pageNo,pageLimit);
        List<UserNoteEntity> userNoteEntities = userNoteRepo.findUserNotesEntitiesByUserId(keycloak_userId,pageable);

        Map<Long,String> storeNotesMessage = new HashMap<>();
        //store info
        List<Long> problemIds = new ArrayList<>();
        userNoteEntities.forEach(res->{
            problemIds.add(res.getProblemId());
            storeNotesMessage.put(res.getProblemId(),res.getContent());
        });

        if(problemIds.isEmpty()) return List.of();
        //collect the accessToken
        String acessToken = getAccessTokenFromKeycloak.getAccessToken();
        Map<Long,InternalProblemInfoDto> resultMap = codeSpaceClient.getAllProblemsInfo(problemIds,userEntity.getEmail(),acessToken);
        return userInfoMapper.mapToNotesList(resultMap,problemIds,storeNotesMessage);
    }

    @Override
    public NoteResDto getNoteForProblem(Long problemId, String keycloak_userId) {
        UserNoteEntity userNoteEntity = userNoteRepo.findUserNoteEntitiesByUserIdAndProblemId(keycloak_userId,problemId);
        if(userNoteEntity==null) return new NoteResDto("",false);
        return new NoteResDto(userNoteEntity.getContent(),true);
    }

    @Transactional
    @Override
    public void updateUserStatistic(UserStatisticsEntityReqDto userStatisticsEntityReqDto){
        String email = userStatisticsEntityReqDto.user_email();
        UserEntity userEntity = userRepo.findUserEntitiesByEmail(email);
        if(userEntity==null) throw new ResourceNotFoundException("User Not Found of This email");
        UserStatisticsEntity Curr_userStats = userStatisticsEntityRepo.findUserStatisticsEntitiesByUserId(userEntity.getId());
        if(Curr_userStats==null) throw new ResourceNotFoundException("UserStatisticsEntity Not Found");
        LocalDate today = LocalDate.now();
        LocalDate oneYearAgo = today.minusYears(1);
        List<LocalDate> activityDates = userCodingActivityRepo.findAllUserCodingActivityEntity(userEntity.getId(),oneYearAgo,today);
        Integer curr = userInfoMapper.findCurrSteak(activityDates);
        Integer new_longest = Math.max(Curr_userStats.getLongestStreak(),curr);
        //update
        Curr_userStats.setTotalSubmissions(userStatisticsEntityReqDto.totalSubmission());
        Curr_userStats.setTotalAccepted(userStatisticsEntityReqDto.totalAccepted());
        Curr_userStats.setTotalProblemsSolved(userStatisticsEntityReqDto.totalProblemSolved());
        Curr_userStats.setEasySolved(userStatisticsEntityReqDto.easySolved());
        Curr_userStats.setMediumSolved(userStatisticsEntityReqDto.mediumSolved());
        Curr_userStats.setHardSolved(userStatisticsEntityReqDto.hardSolved());
        Curr_userStats.setLongestStreak(new_longest);
        Curr_userStats.setCurrentStreak(curr);
        Curr_userStats.setRank(userInfoMapper.findRank(userStatisticsEntityReqDto.easySolved(),
                userStatisticsEntityReqDto.mediumSolved(),
                userStatisticsEntityReqDto.hardSolved()));

    }

    @Transactional
    @Override
    public void updateCodingActivity(UserCodingActivityReqDto coding) {
        UserEntity user = userRepo.findUserEntitiesByEmail(coding.user_email());
        if (user == null) throw new ResourceNotFoundException("User Not Found of This email");
        userCodingActivityRepo.upsertActivity(
                user.getId(),
                coding.activityDate(),
                coding.submissionCount(),
                coding.acceptedCount(),
                coding.problemSolvedCount(),
                user.getKeycloakUserId()
        );
    }

    @Transactional
    @Override
    public void modifyProfileInfo(ProfileDto profileDto,String userKeycloakId){
        UserEntity userEntity = userRepo.findUserEntitiesByKeycloakUserId(userKeycloakId);
        if(userEntity==null) throw new ResourceNotFoundException("User Not Found");
        userEntity.setDisplayName(profileDto.displayName());
        userEntity.setAddress(profileDto.address());
        userEntity.setBio(profileDto.bio());
        userEntity.setAvatarUrl(profileDto.avatarUrl());
        userEntity.setGithub(profileDto.github());
        userEntity.setLinkedin(profileDto.linkedin());
        userEntity.setProfileCompleted(true);
    }

    @Override
    public LeaderBoardViewDto leaderBoardInfo(String userKeycloakId) {
        UserEntity userEntity = userRepo.findUserEntitiesByKeycloakUserId(userKeycloakId);
        if(userEntity==null) throw new ResourceNotFoundException("User Not Found");
        String name =(userEntity.getDisplayName()!=null)?userEntity.getDisplayName():userEntity.getUsername();
        UserStatisticsEntity curUserStats = userStatisticsEntityRepo.findUserStatisticsEntitiesByUserId(userEntity.getId());
        if (curUserStats == null) {
            throw new ResourceNotFoundException(
                    "User statistics not found");
        }
        return new LeaderBoardViewDto(userStatisticsEntityRepo.getAllUsersInfo(),
                name,
                curUserStats.getRank(),
                curUserStats.getTotalProblemsSolved(),
                curUserStats.getLongestStreak());
    }
}
