package com.beacon.beaconuser.service.impl;

import com.beacon.beaconuser.dto.DashboardViewDto;
import com.beacon.beaconuser.entity.UserCodingActivityEntity;
import com.beacon.beaconuser.entity.UserEntity;
import com.beacon.beaconuser.entity.UserLoginActivityEntity;
import com.beacon.beaconuser.entity.UserStatisticsEntity;
import com.beacon.beaconuser.mapper.UserInfoMapper;
import com.beacon.beaconuser.repo.UserCodingActivityRepo;
import com.beacon.beaconuser.repo.UserLoginActivityRepo;
import com.beacon.beaconuser.repo.UserRepo;
import com.beacon.beaconuser.repo.UserStatisticsEntityRepo;
import com.beacon.beaconuser.service.IUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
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
    private final UserInfoMapper userInfoMapper;
    private final UserLoginActivityRepo userLoginActivityRepo;
    private final UserCodingActivityRepo userCodingActivityRepo;
    private final UserStatisticsEntityRepo userStatisticsEntityRepo;
    @Override
    public DashboardViewDto checkUserAndSend(String email, Map<String, String> userInfo) {
        UserEntity userEntity = userRepo.findUserEntitiesByEmail(email);
        if(userEntity==null){
            //create User first
           userEntity = userDBServices.saveUserentity(userInfo);
            UserCodingActivityEntity userCodingActivityEntity = userCodingActivityDBServices.save(userEntity.getId());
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
        UserStatisticsEntity userStatisticsEntity = userStatisticsEntityRepo
                .getReferenceById(userEntity.getId());
        return userInfoMapper.mapToDashboardView(userEntity,ActivityList,userStatisticsEntity);
    }
}
