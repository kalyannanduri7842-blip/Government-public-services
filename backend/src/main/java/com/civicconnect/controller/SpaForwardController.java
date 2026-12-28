package com.civicconnect.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaForwardController {

    @GetMapping({
        "/",
        "/services",
        "/track",
        "/announcements",
        "/about",
        "/contact",
        "/register",
        "/login",
        "/admin/login",
        "/forgot-password",
        "/reset-password",
        "/citizen",
        "/citizen/{*path}",
        "/admin",
        "/admin/{*path}"
    })
    public String forwardSpa() {
        return "forward:/index.html";
    }
}
