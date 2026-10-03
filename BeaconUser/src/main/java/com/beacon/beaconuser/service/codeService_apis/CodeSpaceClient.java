package com.beacon.beaconuser.service.codeService_apis;

import com.beacon.beaconuser.entity.TopicStatDto;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;

@Component
@RequiredArgsConstructor
public class CodeSpaceClient {
    private final RestClient restClient;
    @Value("${codeSpace.base_url}")
    private String codeSpaceBaseUrl;
    public List<TopicStatDto> getTop5Topics(String email,String accessToken){
        return restClient
                .get()
                .uri(uriBuilder -> uriBuilder
                        .path(codeSpaceBaseUrl + "code/inter/userservice")
                        .queryParam("User_email", email)
                        .build()
                )
                .headers(headers ->
                        headers.setBearerAuth(accessToken)
                )
                .retrieve()
                .body(new ParameterizedTypeReference<List<TopicStatDto>>() {});
    }
}
