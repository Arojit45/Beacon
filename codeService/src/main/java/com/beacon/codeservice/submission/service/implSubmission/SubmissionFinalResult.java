package com.beacon.codeservice.submission.service.implSubmission;

import com.beacon.codeservice.asyncUpdate.service.UpdateUserInfoService;
import com.beacon.codeservice.exception.handler.ResourceNotFoundException;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.decision.DecisionMaker;
import com.beacon.codeservice.submission.dto.DecisionResultDto;
import com.beacon.codeservice.submission.dto.SubmissionExecuteResDto;
import com.beacon.codeservice.submission.dto.SubmissionResultMetaDTo;
import com.beacon.codeservice.submission.entity.Submission;
import com.beacon.codeservice.submission.entity.SubmissionTestResult;
import com.beacon.codeservice.submission.mapper.SubmissionMapper;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import com.beacon.codeservice.submission.repo.SubmissionTestResultRepo;
import com.beacon.codeservice.submission.service.IWebSocketService;
import com.beacon.codeservice.submission.service.implSubmission.submissionServices.SubmissionEntityDBService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class SubmissionFinalResult {
    private final DecisionMaker decisionMaker;
    private final SubmissionRepo submissionRepo;
    private final SubmissionMapper submissionMapper;
    private final IWebSocketService iWebSocketService;
    private final SubmissionTestResultRepo submissionTestResultRepo;
    private final SubmissionEntityDBService submissionEntityDBService;
    private final UpdateUserInfoService updateUserInfoService;
    public void FinalSubmissionResult(List<SubmissionTestResult> submissionTestResults,Long submissionId){
        System.out.println("come To Final");
        Submission savedSubmission = (Submission) submissionRepo.findSubmissionById(submissionId).orElseThrow(()->new ResourceNotFoundException("Submission Not Found"));
        String executionTime = savedSubmission.getExecutionTime().toString();
        if (executionTime.isBlank()) {
            throw new IllegalStateException("Submission time limit is null for submission " + submissionId);
        }
        //send the list to the decision so Final Verdict Come
        DecisionResultDto finalStatus = decisionMaker.verdict(submissionTestResults,new BigDecimal(savedSubmission.getExecutionTime()));
        System.out.println("Descission");

        int updatedSubmission = submissionEntityDBService.updateSubmission(savedSubmission.getId(),finalStatus.status());
        //Return the Submission Response
        SubmissionResultMetaDTo submissionResultMetaDTo = submissionMapper.
                mapToSubmissionResultMetaDto(submissionTestResults,finalStatus);
        SubmissionExecuteResDto submissionResDto = submissionMapper.mapToSubmissionResDto(savedSubmission,finalStatus.status(),submissionResultMetaDTo);
        //calling async Function
        updateUserInfoService.updateUserCodingActivityAndUserStat(savedSubmission.getUser());
        //Submission Dto ready to PUSH
        iWebSocketService.sendResult(savedSubmission.getUser(),submissionResDto);
        return;
    }
    public void checkAndSendResult(Long submissionId){
        Submission submission = submissionRepo.findById(submissionId)
                .orElseThrow(()->new ResourceNotFoundException("Submission Not Found"));

        if (submission.getStatus() == SubmissionStatus.PENDING) {
            return; // Judge0 still processing
        }
        List<SubmissionTestResult> submissionTestResults = submissionTestResultRepo.findSubmissionTestResultBySubmission_Id(submissionId);
        //transfer control to FinalSubmissionResult
        FinalSubmissionResult(submissionTestResults,submissionId);
        return;
    }
}
