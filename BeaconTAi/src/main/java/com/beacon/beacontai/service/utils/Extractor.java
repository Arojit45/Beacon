package com.beacon.beacontai.service.utils;

public class Extractor {
    public String Extract(String message){
        String marker = "STUDENT'S CURRENT MESSAGE\n=========================";
        if(message==null) return "";
        String result = "";
        int index = message.indexOf(marker);
        if(index !=-1){
            result= message.substring(index + marker.length()).trim();
        }
        return result;
    }
}
