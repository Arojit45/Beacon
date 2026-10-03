package com.beacon.codeservice.submission.service;

import com.beacon.codeservice.submission.dto.TopicStatDto;

import java.util.List;

public interface InternalSubmissionService {
    public List<TopicStatDto> getTop5TopicUserSolveMostProblem(String email);
}
