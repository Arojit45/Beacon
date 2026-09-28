package com.beacon.codeservice.submission.service.implSubmission;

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
    public void FinalSubmissionResult(List<SubmissionTestResult> submissionTestResults,Long submissionId){
        Submission savedSubmission = (Submission) submissionRepo.findSubmissionById(submissionId).orElseThrow(()->new ResourceNotFoundException("Submission Not Found"));
        System.out.println("FROM FINALSUBMISSION_TEST_RESULT");
        submissionTestResults.forEach(result -> System.out.println(result.getExecutionTime()));
        //send the list to the decision so Final Verdict Come
        DecisionResultDto finalStatus = decisionMaker.verdict(submissionTestResults,new BigDecimal(savedSubmission.getExecutionTime()));
        SubmissionStatus updated_status = SubmissionStatus.PENDING;
        //update submission status
        if(finalStatus.status().toString().equals(SubmissionStatus
                .ACCEPTED.toString())) updated_status = SubmissionStatus.ACCEPTED;
        else  updated_status = SubmissionStatus.REJECTED;
        System.out.println(updated_status);
        System.out.println(finalStatus);
        int updatedSubmission = submissionEntityDBService.updateSubmission(savedSubmission.getId(),updated_status);
        System.out.println("FROM FINAL SUBMISSION UPDATED NUMBER: "+updatedSubmission);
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
