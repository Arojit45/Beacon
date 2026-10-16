package com.beacon.beacontai.repo;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
@RequiredArgsConstructor
public class TeacherDailyUsageRepo {
    private final JdbcTemplate jdbcTemplate;

    public boolean reserveMessage(
            String userId,
            LocalDate date,
            int limit
    ) {
        List<Integer> result = jdbcTemplate.query("""
            INSERT INTO teacher_daily_usage
                (user_id, usage_date, message_count)
            VALUES (?, ?, 1)
            ON CONFLICT (user_id, usage_date)
            DO UPDATE SET
                message_count =
                    teacher_daily_usage.message_count + 1
            WHERE teacher_daily_usage.message_count < ?
            RETURNING message_count
            """,
                (rs, rowNum) -> rs.getInt(1),
                userId, date, limit
        );

        return !result.isEmpty();
    }
}
