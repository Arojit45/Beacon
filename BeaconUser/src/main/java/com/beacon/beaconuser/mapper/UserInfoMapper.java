package com.beacon.beaconuser.mapper;

import com.beacon.beaconuser.dto.*;
import com.beacon.beaconuser.entity.*;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class UserInfoMapper {
    public Map<String, String> mapUserinfo(Jwt jwt) {
        Map<String, String> map = new HashMap<>();
        map.put("email", jwt.getClaimAsString("email"));
        // Actual username from Auth0
        map.put("User_name",jwt.getClaimAsString("https://beacon.com/username"));
        // Phone number from Auth0
        map.put("phone_number",jwt.getClaimAsString("https://beacon.com/phone_number"));
        // Auth0 user ID
        map.put("keycloak_id", jwt.getSubject());
        map.put("role", jwt.getClaimAsString("roles"));
        return map;
    }
    public DashboardViewDto mapToDashboardView(UserEntity userEntity,
                                               List<LocalDate> activityDate,
                                               UserStatisticsEntity userStatisticsEntity){
        String name = userEntity.getUsername();
        if(userEntity.getDisplayName()!=null) name = userEntity.getDisplayName();
        return new DashboardViewDto(
                userEntity.getId(),
                userEntity.getEmail(),
                name,
                userEntity.getCreatedAt().toLocalDate(),
                activityDate,
                userStatisticsEntity.getLongestStreak(),
                userStatisticsEntity.getCurrentStreak(),
                userStatisticsEntity.getEasySolved(),
                userStatisticsEntity.getMediumSolved(),
                userStatisticsEntity.getHardSolved()
        );
    }
    public ProfileViewDto mapToProfileViewDto(UserEntity userEntity,
                                              UserStatisticsEntity userStatisticsEntity,
                                              List<TopicStatDto> Topiclist,
                                              List<ProfileSubmissionView> ActivityList,
                                              Integer TotalActiveDays){
        String name = userEntity.getUsername();
        if(userEntity.getDisplayName()!=null) name = userEntity.getDisplayName();
        return new ProfileViewDto(userStatisticsEntity.getRank(),
                userEntity.getGithub(),
                userEntity.getLinkedin(),
                userEntity.getEmail(),
                userEntity.getPhoneNumber(),
                userEntity.getAddress(),
                userEntity.getBio(),
                name,TotalActiveDays,
                ActivityList,
                userStatisticsEntity.getEasySolved(),
                userStatisticsEntity.getMediumSolved(),
                userStatisticsEntity.getHardSolved(),
                Topiclist);
    }
    public List<BookMarkView> mapToBookMarkList(Map<Long, InternalProblemInfoDto> results,List<Long> problemIds){
        List<BookMarkView> finalList = new ArrayList<>();
        problemIds.forEach(res->{
            InternalProblemInfoDto internalProblemInfoDto = results.get(res);
            finalList.add(new BookMarkView(res,internalProblemInfoDto.title(),
                    internalProblemInfoDto.topic(),
                    internalProblemInfoDto.difficulty(),
                    internalProblemInfoDto.status(),
                    internalProblemInfoDto.submitAt()));
        });
        return finalList;
    }
    public List<NotesView> mapToNotesList(
            Map<Long, InternalProblemInfoDto> results,
            List<Long> problemIds,
            Map<Long, String> content) {

        List<NotesView> finalList = new ArrayList<>();

        for (Long problemId : problemIds) {
            InternalProblemInfoDto info = results.get(problemId);

            if (info == null) {
                throw new IllegalStateException(
                        "Problem info missing from CodeService for problemId: "
                                + problemId
                );
            }

            finalList.add(new NotesView(
                    problemId,
                    info.title(),
                    info.topic(),
                    info.difficulty(),
                    info.status(),
                    info.submitAt(),
                    content.get(problemId)
            ));
        }

        return finalList;
    }

    public UserStatisticsEntity mapToUserStatisticsEntity(UserStatisticsEntityReqDto user,List<LocalDate> activityList,Integer longest){
        Integer curr = findCurrSteak(activityList);
        Integer new_longest = Math.max(longest,curr);
        UserStatisticsEntity userStatisticsEntity = new UserStatisticsEntity();
        userStatisticsEntity.setTotalSubmissions(user.totalSubmission());
        userStatisticsEntity.setTotalAccepted(user.totalAccepted());
        userStatisticsEntity.setTotalProblemsSolved(user.totalProblemSolved());
        userStatisticsEntity.setEasySolved(user.easySolved());
        userStatisticsEntity.setMediumSolved(user.mediumSolved());
        userStatisticsEntity.setHardSolved(user.hardSolved());
        userStatisticsEntity.setCurrentStreak(curr);
        userStatisticsEntity.setLongestStreak(new_longest);
        userStatisticsEntity.setRank(findRank(user.easySolved(),user.mediumSolved(),user.hardSolved()));
        return userStatisticsEntity;
    }

    public Integer findCurrSteak(List<LocalDate> dates){
        if(dates==null||dates.isEmpty()) return 0;
        LocalDate today = LocalDate.now();
        LocalDate expected = today;
        if(dates.contains(today)) expected=today.minusDays(1);
        int streak = 0;
        for (LocalDate date : dates) {
            if(date.isAfter(expected)) continue;
            if(date.equals(expected)){
                streak++;
                expected = expected.minusDays(1);
            }
            else break;
        }
        return streak;
    }
    public Integer findRank(Long easy,Long medium,Long hard){
        //easy = 10 point
        //medium = 20 point
        //hard = 30 point
        //For Now Total People I Take 10000(No of User)
        int rank = Math.toIntExact(10000-((easy * 10) + (medium * 20) + (hard * 30)));
        if(rank<=0) return 1;
        return rank;
    }
}
