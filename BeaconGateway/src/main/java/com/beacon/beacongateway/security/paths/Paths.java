package com.beacon.beacongateway.security.paths;

import java.util.ArrayList;
import java.util.List;

public class Paths {
    public final List<String> PrivatePaths(){
        List<String> list = new ArrayList<>();
        list.add("/codeservice/**");
        list.add("/user/**");
        return list;
    }
    public final List<String> publicPaths(){
        List<String> list = new ArrayList<>();
        list.add("/user/login");
        list.add("/user/register");
        return list;
    }
}
