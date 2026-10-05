package com.beacon.beaconuser.dto;

import java.time.LocalDate;

public record ProfileSubmissionView(
        Integer total_Submission,
        LocalDate submission_Date
) {
}
