package com.beacon.codeservice.judge0.service.utils;

import com.beacon.codeservice.judge0.dto.RunJudgeTokenResDto;
import lombok.Getter;
import lombok.Setter;

@Getter@Setter
public class PairUserAndReference {
    private RunJudgeTokenResDto User_result;
    private RunJudgeTokenResDto Reference_result;
}
