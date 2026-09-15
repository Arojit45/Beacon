package com.beacon.beacontai.repo;

import com.beacon.beacontai.entity.TeacherMessages;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TeacherMessageRepo extends JpaRepository<TeacherMessages,Long> {
}
