package com.beacon.codeservice.judge0.WrapperDto;

import com.beacon.codeservice.judge0.dto.JudgeTokenResDto;

import java.util.List;

public record JudgeTokenResDto_List_Wrapper(
        List<JudgeTokenResDto> submissions
) {
}
