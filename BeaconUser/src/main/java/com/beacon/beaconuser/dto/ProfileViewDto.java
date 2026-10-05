package com.beacon.beaconuser.dto;

import java.time.LocalDate;
import java.util.List;

public record ProfileViewDto(
        Integer user_rank,
        String git_link,
        String linkedin_link,
        String email,
        String ph_number,
        String address,
        String user_bio,
        String user_name,
        Integer total_activeDays,
        List<ProfileSubmissionView> submissions,
        Long easy_level_Q_solve,
        Long medium_level_Q_solve,
        Long hard_level_Q_solve,
        List<TopicStatDto> topSkills_Dto
) {
}
