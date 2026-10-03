package com.beacon.codeservice.submission.service.implInternalSubmission;

import com.beacon.codeservice.submission.dto.TopicStatDto;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import com.beacon.codeservice.submission.service.InternalSubmissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ImplInternalSubmission implements InternalSubmissionService {
    private final SubmissionRepo submissionRepo;
    @Override
    public List<TopicStatDto> getTop5TopicUserSolveMostProblem(String email) {
        Pageable top5 = PageRequest.of(0, 5);
        List<TopicStatDto> ans = submissionRepo.findTopTopics(email,top5);
        return ans;
    }
}
