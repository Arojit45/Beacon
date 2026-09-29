package com.beacon.codeservice.problem.utils;

import com.beacon.codeservice.problem.entity.Problem;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class ProblemSearchFilter {
    public static Specification<Problem> filter(Long problemId, String title,String description,String difficulty, String topic){
        return ((root,query,criteriaBuilder)->{
            List<Predicate> predicates = new ArrayList<>();
            if(problemId!=null){
                predicates.add(criteriaBuilder.equal(root.get("Problem").get("id"),problemId));
            }
            if(description!=null){
                predicates.add(criteriaBuilder.equal(root.get("description"),description));
            }
            if(title!=null){
                predicates.add(criteriaBuilder.equal(root.get("title"),title));
            }
            if(difficulty!=null){
                predicates.add( criteriaBuilder.equal(root.get("difficulty"),difficulty));
            }
            if(topic!=null){
                predicates.add(criteriaBuilder.equal(root.get("topic"),topic));
            }
            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        });
    }
}
