package com.beacon.beacontai.dto;


import com.beacon.beacontai.Enum.Difficulty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;


@Getter@Setter
public class ProblemResDto{
   private  Long problemId;
   private String title;
   private String description;
   private String topic;
   private Difficulty difficulty;
   private List<String> constrain;
}
