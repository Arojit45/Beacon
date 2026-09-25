package com.beacon.codeservice.submission.service.impl;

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
import com.beacon.codeservice.submission.service.impl.submissionServices.SubmissionEntityDBService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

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
    public void FinalSubmissionResult(List<SubmissionTestResult> submissionTestResults,Long submissionId){
        System.out.println("ok NOW reach to  FINAL SUBMISSION RESULT1");
        Submission savedSubmission = (Submission) submissionRepo.findSubmissionById(submissionId).orElseThrow(()->new ResourceNotFoundException("Submission Not Found"));
        //send the list to the decision so Final Verdict Come
        DecisionResultDto finalStatus = decisionMaker.verdict(submissionTestResults,savedSubmission.getExecutionTime());
        System.out.println("come from decisionResult maker.."+finalStatus);
        //update submission status
        if(finalStatus.status().toString().equals(SubmissionStatus
                .ACCEPTED.toString())) savedSubmission.setStatus(SubmissionStatus.ACCEPTED);
        else if(finalStatus.status().toString().equals(SubmissionStatus
                .REJECTED.toString())) savedSubmission.setStatus(SubmissionStatus.REJECTED);
        Submission updatedSubmission = submissionEntityDBService.save(savedSubmission);
        System.out.println("FROM FINAL SUBMISSION UPDATED"+updatedSubmission);
        //Return the Submission Response
        SubmissionResultMetaDTo submissionResultMetaDTo = submissionMapper.
                mapToSubmissionResultMetaDto(submissionTestResults,finalStatus);
        SubmissionExecuteResDto submissionResDto = submissionMapper.mapToSubmissionResDto(savedSubmission,submissionResultMetaDTo);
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
