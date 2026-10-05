package com.beacon.codeservice.asyncUpdate.service;

import com.beacon.codeservice.asyncUpdate.Client.UserClient;
import com.beacon.codeservice.asyncUpdate.api.GetAccessTokenFromKeycloak;
import com.beacon.codeservice.asyncUpdate.dto.ProblemInfoOfUserStats;
import com.beacon.codeservice.asyncUpdate.dto.UserCodingActivityDto;
import com.beacon.codeservice.asyncUpdate.dto.UserStatisticsEntityDto;
import com.beacon.codeservice.problem.repo.ProblemRepo;
import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.repo.SubmissionRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class UpdateUserInfoService {
    private final SubmissionRepo submissionRepo;
    private final ProblemRepo problemRepo;
    private final GetAccessTokenFromKeycloak getAccessTokenFromKeycloak;
    private final UserClient userClient;
    @Async("userStatisticsExecutor")
    public void updateUserCodingActivityAndUserStat(String user_email){
        try{
            LocalDate today = LocalDate.now();
            LocalDateTime start = today.atStartOfDay();
            LocalDateTime end = today.plusDays(1).atStartOfDay();
            LocalDateTime tomorrow = LocalDateTime.now().plusDays(1);
            LocalDateTime yearAgo = LocalDateTime.now().minusYears(1);
            Integer today_totalSubmission = submissionRepo.countSubmissionByUserAndSubmittedAtBetween(user_email, LocalDateTime.now().minusDays(1),LocalDateTime.now()).intValue();
            Integer today_totalAcceptSubmission = submissionRepo.countSubmissionByUserAndSubmittedAtAndStatus(user_email,LocalDateTime.now(), SubmissionStatus.ACCEPTED);
            Integer today_totalProblemSolution = submissionRepo.findTotalProblemSolveToday(user_email,start,end);
            Long accepted_submission = submissionRepo.countSubmissionByUserAndStatus(user_email, SubmissionStatus.ACCEPTED);
            Long Total_submission = submissionRepo.countSubmissionByUserAndSubmittedAtBetween(user_email,yearAgo, tomorrow);
            ProblemInfoOfUserStats problemInfoOfUserStats = submissionRepo.findUserSolvedStats(user_email,SubmissionStatus.ACCEPTED);
            UserStatisticsEntityDto userStatisticsEntityDto = new UserStatisticsEntityDto(
                    user_email,
                    Total_submission,accepted_submission,
                    problemInfoOfUserStats.totalProblemSolved(),
                    problemInfoOfUserStats.easySolved(),
                    problemInfoOfUserStats.mediumSolved(),
                    problemInfoOfUserStats.hardSolved());

            UserCodingActivityDto userCodingActivityDto = new UserCodingActivityDto(
                    user_email,
                    LocalDate.now(),
                    today_totalSubmission,
                    today_totalAcceptSubmission,
                    today_totalProblemSolution);

            String accessToken = getAccessTokenFromKeycloak.getAccessToken();
            userClient.updateUserCodingActivity(userCodingActivityDto,accessToken);
            userClient.updateUserStatistics(userStatisticsEntityDto,accessToken);
        }
        catch (Exception e){
            log.error(
                    "Failed to update user statistics for {}",
                    user_email,
                    e
            );
        }
    }
}
