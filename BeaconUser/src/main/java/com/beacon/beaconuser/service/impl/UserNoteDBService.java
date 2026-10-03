package com.beacon.beaconuser.service.impl;

import com.beacon.beaconuser.entity.UserNoteEntity;
import com.beacon.beaconuser.repo.UserNoteRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class UserNoteDBService {
    private final UserNoteRepo userNoteRepo;
    @Transactional
    public UserNoteEntity save(UserNoteEntity userNoteEntity){
       return userNoteRepo.save(userNoteEntity);
    }
    @Transactional
    public UserNoteEntity update(String content,Long id){
        UserNoteEntity userNoteEntity = userNoteRepo.findById(id).orElseThrow(()->new RuntimeException("notes Not Found"));
        userNoteEntity.setContent(content);
        return userNoteEntity;
    }
}
