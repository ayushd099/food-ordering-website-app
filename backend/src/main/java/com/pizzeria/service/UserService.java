package com.pizzeria.service;

import com.pizzeria.entity.User;
import com.pizzeria.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    public User createOrGetUser(String email, String name) {
        Optional<User> existingUser = userRepository.findByEmail(email);

        if (existingUser.isPresent()) {
            return existingUser.get();
        }

        User newUser = new User();
        newUser.setEmail(email);
        newUser.setName(name != null ? name : email.split("@")[0]);
        newUser.setVerified(false);

        return userRepository.save(newUser);
    }

    public User createOrGetUser(String email, String name, String phoneNumber) {
        Optional<User> existingUser = userRepository.findByEmail(email);

        if (existingUser.isPresent()) {
            return existingUser.get();
        }

        User newUser = new User();
        newUser.setEmail(email);
        newUser.setName(name != null ? name : email.split("@")[0]);
        newUser.setPhoneNumber(phoneNumber);
        newUser.setVerified(false);

        return userRepository.save(newUser);
    }

    
    public void verifyUser(String email) {
        Optional<User> user = userRepository.findByEmail(email);
        if (user.isPresent()) {
            User u = user.get();
            u.setVerified(true);
            userRepository.save(u);
        }
    }
    
    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }
    
    public boolean setPassword(String email, String password) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setPassword(passwordEncoder.encode(password));
            userRepository.save(user);
            return true;
        }
        return false;
    }
    
    public boolean validatePassword(String email, String password) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getPassword() != null) {
                return passwordEncoder.matches(password, user.getPassword());
            }
        }
        return false;
    }
    
    public boolean changePassword(String email, String currentPassword, String newPassword) {
        if (validatePassword(email, currentPassword)) {
            return setPassword(email, newPassword);
        }
        return false;
    }
    
    public boolean hasPassword(String email) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        return userOpt.isPresent() && userOpt.get().getPassword() != null;
    }
    
    public boolean updatePhoneNumber(String email, String phoneNumber) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setPhoneNumber(phoneNumber);
            userRepository.save(user);
            return true;
        }
        return false;
    }
}
