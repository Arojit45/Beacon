package com.beacon.beaconuser.service.codeService_apis;

import com.beacon.beaconuser.dto.InternalProblemInfoDto;
import com.beacon.beaconuser.dto.TopicStatDto;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class CodeSpaceClient {
    private final RestClient restClient;
    @Value("${codeSpace.base_url}")
    private String codeSpaceBaseUrl;
    public List<TopicStatDto> getTop5Topics(String email,String accessToken){
        return restClient
                .get()
                .uri(codeSpaceBaseUrl+"code/inter/userservice"+"?User_email={email}",email)
                .headers(headers -> headers.setBearerAuth(accessToken))
                .retrieve()
                .body(new ParameterizedTypeReference<List<TopicStatDto>>() {});
    }
    public Map<Long, InternalProblemInfoDto> getAllProblemsInfo(List<Long> problemIds,String user_email,String accessToken){
        StringBuilder url = new StringBuilder();
        url.append(codeSpaceBaseUrl);
        url.append("code/problem/probleminfo" + "?User_email=").append(user_email).append(",").append("&problemIds=");
        problemIds.forEach(res->{
            url.append(res);
            url.append(",");
        });
        url.deleteCharAt(url.length()-1);
        return restClient
                .get()
                .uri(url.toString())
                .headers(headers ->
                        headers.setBearerAuth(accessToken)
                )
                .retrieve()
                .body(new ParameterizedTypeReference<Map<Long, InternalProblemInfoDto>>() {});
    }
}
