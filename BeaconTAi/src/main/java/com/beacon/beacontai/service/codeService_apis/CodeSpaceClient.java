    package com.beacon.beacontai.service.codeService_apis;

import com.beacon.beacontai.dto.ProblemResDto;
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
    public ProblemResDto getAllProblemsInfo(Long problemsId,String accessToken){
        StringBuilder url = new StringBuilder();
        url.append(codeSpaceBaseUrl);
        url.append("code/problem//ai-flow-probleminfo" + "?problemIds=").append(problemsId);
        return restClient
                .get()
                .uri(url.toString())
                .headers(headers ->
                        headers.setBearerAuth(accessToken)
                )
                .retrieve()
                .body(new ParameterizedTypeReference<ProblemResDto>() {});
    }
}
