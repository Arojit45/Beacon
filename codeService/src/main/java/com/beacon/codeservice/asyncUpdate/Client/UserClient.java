package com.beacon.codeservice.asyncUpdate.Client;


import com.beacon.codeservice.asyncUpdate.dto.UserCodingActivityDto;
import com.beacon.codeservice.asyncUpdate.dto.UserStatisticsEntityDto;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class UserClient {
    private final RestClient restClient;
    @Value("${codeSpace.base_url}")
    private String userBaseUrl;
    public void updateUserStatistics(UserStatisticsEntityDto userStatisticsEntityDto,String accessToken){
         restClient
                .put()
                .uri(uriBuilder -> uriBuilder.path(userBaseUrl + "user/profile/userstatics").build())
                .headers(headers -> headers.setBearerAuth(accessToken))
                .body(userStatisticsEntityDto)
                .retrieve().toBodilessEntity();
    };
    public void updateUserCodingActivity(UserCodingActivityDto userCodingActivityDto, String accessToken){
        restClient
                .put()
                .uri(uriBuilder -> uriBuilder.path(userBaseUrl + "user/profile/usercodeactivity").build())
                .headers(headers -> headers.setBearerAuth(accessToken))
                .body(userCodingActivityDto)
                .retrieve().toBodilessEntity();
    };
}
