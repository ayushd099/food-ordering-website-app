package com.pizzeria.service;

import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;

@Service
public class OTPService {
    
    private final Map<String, String> otpStorage = new HashMap<>();
    private final Map<String, Long> otpTimestamp = new HashMap<>();
    private final Random random = new Random();
    
    public String generateOTP(String email) {
        String otp = String.format("%06d", random.nextInt(1000000));
        otpStorage.put(email, otp);
        otpTimestamp.put(email, System.currentTimeMillis());
        return otp;
    }
    
    public boolean verifyOTP(String email, String otp) {
        if (!otpStorage.containsKey(email)) {
            return false;
        }
        
        // Check if OTP expired (5 minutes)
        Long timestamp = otpTimestamp.get(email);
        if (System.currentTimeMillis() - timestamp > 5 * 60 * 1000) {
            otpStorage.remove(email);
            otpTimestamp.remove(email);
            return false;
        }
        
        String storedOTP = otpStorage.get(email);
        if (storedOTP.equals(otp)) {
            otpStorage.remove(email);
            otpTimestamp.remove(email);
            return true;
        }
        
        return false;
    }
}
