package com.beacon.beaconuser.service.impl;

import com.beacon.beaconuser.dto.DashboardViewDto;
import com.beacon.beaconuser.dto.ProfileViewDto;
import com.beacon.beaconuser.entity.*;
import com.beacon.beaconuser.exception.handler.ResourceNotFoundException;
import com.beacon.beaconuser.mapper.UserInfoMapper;
import com.beacon.beaconuser.repo.UserCodingActivityRepo;
import com.beacon.beaconuser.repo.UserLoginActivityRepo;
import com.beacon.beaconuser.repo.UserRepo;
import com.beacon.beaconuser.repo.UserStatisticsEntityRepo;
import com.beacon.beaconuser.service.IUserService;
import com.beacon.beaconuser.service.api.GetAccessTokenFromKeycloak;
import com.beacon.beaconuser.service.codeService_apis.CodeSpaceClient;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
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
    private final CodeSpaceClient codeSpaceCommunication;
    @Override
    public DashboardViewDto checkUserAndSend(Map<String, String> userInfo) {
        //choose Keycloak Because May be user change email with Keycloak
        UserEntity userEntity = userRepo.findUserEntitiesByKeycloakUserId(userInfo.get("keycloak_id"));
        if(userEntity==null){
            //create User first
           userEntity = userDBServices.saveUserentity(userInfo);
        }
        //Login is creat no matter User first time login or present user login
        if(userLoginActivityRepo.findUserLoginActivityEntityByUserIdAndActivityDate(userEntity.getId(),LocalDate.now())==null){
            UserLoginActivityEntity userLoginActivityEntity = userLoginActivityDBServices.save(userEntity.getId());
        }
        LocalDate today = LocalDate.now();
        LocalDate monthAgo = today.withDayOfMonth(1);
        List<LocalDate> ActivityList = userCodingActivityRepo.
                findAllUserCodingActivityEntity(userEntity.getId()
                        ,monthAgo
                        ,today)
                .stream()
                .map(UserCodingActivityEntity::getActivityDate)
                .toList();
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
        List<LocalDate> ActivityList = userCodingActivityRepo.
                findAllUserCodingActivityEntity(userEntity.getId()
                        ,oneYearAgo
                        ,today)
                .stream()
                .map(UserCodingActivityEntity::getActivityDate)
                .toList();
        UserStatisticsEntity userStatisticsEntity = userStatisticsEntityRepo.findById(userEntity.getId()).orElseThrow(() ->
                new ResourceNotFoundException(
                        "User statistics not found"
                )
        );
        String acessToken = getAccessTokenFromKeycloak.getAccessToken();
        List<TopicStatDto> list = codeSpaceCommunication.getTop5Topics(userEntity.getEmail(),acessToken);
        return userInfoMapper.mapToProfileViewDto(userEntity,
                userStatisticsEntity,
                list,
                ActivityList,
                totalActive_days);
    }
}
