package com.pizzeria.controller;

import com.pizzeria.dto.*;
import com.pizzeria.entity.User;
import com.pizzeria.service.EmailService;
import com.pizzeria.service.OTPService;
import com.pizzeria.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class AuthController {
    
    @Autowired
    private OTPService otpService;
    
    @Autowired
    private EmailService emailService;
    
    @Autowired
    private UserService userService;
    
    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOTP(@RequestBody OTPRequest request) {
        try {
            String otp = otpService.generateOTP(request.getEmail());
            emailService.sendOTPEmail(request.getEmail(), otp);
            
            // Create or get user (with phone number if provided)
            if (request.getPhoneNumber() != null && !request.getPhoneNumber().isEmpty()) {
                userService.createOrGetUser(request.getEmail(), request.getName(), request.getPhoneNumber());
            } else {
                userService.createOrGetUser(request.getEmail(), request.getName());
            }
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "OTP sent successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to send OTP: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOTP(@RequestBody OTPVerifyRequest request) {
        boolean isValid = otpService.verifyOTP(request.getEmail(), request.getOtp());
        
        if (isValid) {
            userService.verifyUser(request.getEmail());
            User user = userService.getUserByEmail(request.getEmail()).orElse(null);
            
            if (user != null) {
                Map<String, Object> response = new HashMap<>();
                response.put("id", user.getId());
                response.put("name", user.getName());
                response.put("email", user.getEmail());
                response.put("role", user.getRole().toString());
                response.put("verified", user.getVerified());
                response.put("hasPassword", user.getPassword() != null);
                response.put("phoneNumber", user.getPhoneNumber());
                return ResponseEntity.ok(response);
            }
        }
        
        Map<String, String> error = new HashMap<>();
        error.put("error", "Invalid OTP");
        return ResponseEntity.badRequest().body(error);
    }
    
    @PostMapping("/set-password")
    public ResponseEntity<?> setPassword(@RequestBody SetPasswordRequest request) {
        try {
            boolean success = userService.setPassword(request.getEmail(), request.getPassword());
            
            if (success) {
                User user = userService.getUserByEmail(request.getEmail()).orElse(null);
                if (user != null) {
                    Map<String, Object> response = new HashMap<>();
                    response.put("message", "Password set successfully");
                    response.put("id", user.getId());
                    response.put("name", user.getName());
                    response.put("email", user.getEmail());
                    response.put("role", user.getRole().toString());
                    response.put("verified", user.getVerified());
                    response.put("hasPassword", true);
                    response.put("phoneNumber", user.getPhoneNumber());
                    return ResponseEntity.ok(response);
                }
            }
            
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to set password");
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Error: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            boolean isValid = userService.validatePassword(request.getEmail(), request.getPassword());
            
            if (isValid) {
                User user = userService.getUserByEmail(request.getEmail()).orElse(null);
                
                if (user != null) {
                    Map<String, Object> response = new HashMap<>();
                    response.put("id", user.getId());
                    response.put("name", user.getName());
                    response.put("email", user.getEmail());
                    response.put("role", user.getRole().toString());
                    response.put("verified", user.getVerified());
                    response.put("hasPassword", true);
                    response.put("phoneNumber", user.getPhoneNumber());
                    return ResponseEntity.ok(response);
                }
            }
            
            Map<String, String> error = new HashMap<>();
            error.put("error", "Invalid email or password");
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Login failed: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody ChangePasswordRequest request) {
        try {
            boolean success = userService.changePassword(
                request.getEmail(), 
                request.getCurrentPassword(), 
                request.getNewPassword()
            );
            
            if (success) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Password changed successfully");
                return ResponseEntity.ok(response);
            }
            
            Map<String, String> error = new HashMap<>();
            error.put("error", "Current password is incorrect");
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Error: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @GetMapping("/check-password/{email}")
    public ResponseEntity<?> checkPassword(@PathVariable String email) {
        boolean hasPassword = userService.hasPassword(email);
        Map<String, Boolean> response = new HashMap<>();
        response.put("hasPassword", hasPassword);
        return ResponseEntity.ok(response);
    }
    
    @PutMapping("/update-phone")
    public ResponseEntity<?> updatePhoneNumber(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String phoneNumber = request.get("phoneNumber");
            
            if (email == null || phoneNumber == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Email and phone number are required");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Validate phone number (10-15 digits)
            if (!phoneNumber.matches("^[0-9]{10,15}$")) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Phone number must be 10-15 digits");
                return ResponseEntity.badRequest().body(error);
            }
            
            boolean success = userService.updatePhoneNumber(email, phoneNumber);
            
            if (success) {
                User user = userService.getUserByEmail(email).orElse(null);
                if (user != null) {
                    Map<String, Object> response = new HashMap<>();
                    response.put("message", "Phone number updated successfully");
                    response.put("phoneNumber", user.getPhoneNumber());
                    return ResponseEntity.ok(response);
                }
            }
            
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update phone number");
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Error: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
