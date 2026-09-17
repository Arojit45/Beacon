package com.beacon.beacontai.client;

import com.beacon.beacontai.dto.ProblemResDto;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestClient;

public class BeaconAiClient {
    public RestClient restClient;
    public ProblemResDto restProblemServer(String baseUrl,Long id){
        return restClient.get()
                .uri(baseUrl+"/"+id)
                .header("API-VERSION","1.0")
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .body(ProblemResDto.class);
    }
}
