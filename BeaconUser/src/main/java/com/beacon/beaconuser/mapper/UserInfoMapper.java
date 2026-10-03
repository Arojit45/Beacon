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
    public Map<String,String> mapUserinfo(Jwt jwt){
        Map<String,String> map = new HashMap<>();
        map.put("email",jwt.getClaimAsString("email"));
        map.put("User_name", jwt.getClaimAsString("name"));
        map.put("phone_number", jwt.getClaimAsString("phone_number"));
        map.put("keycloak_id", jwt.getClaimAsString("sub"));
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
                                              List<LocalDate> ActivityList,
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
    public List<NotesView> mapToNotesList(Map<Long, InternalProblemInfoDto> results, List<Long> problemIds,Map<Long,String> content){
        List<NotesView> finalList = new ArrayList<>();
        problemIds.forEach(res->{
            InternalProblemInfoDto internalProblemInfoDto = results.get(res);
            finalList.add(new NotesView(internalProblemInfoDto.title(),
                    internalProblemInfoDto.topic(),
                    internalProblemInfoDto.difficulty(),
                    internalProblemInfoDto.status(),
                    internalProblemInfoDto.submitAt(),
                    content.get(res)
                    ));
        });
        return finalList;
    }
}
