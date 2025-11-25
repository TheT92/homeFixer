package com.homefixer.common.model;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {
    private Integer id;
    private UUID uuid;
    private String password;
    private String firstName;
    private String lastName;
    private String email;
    private Boolean delFlag; // 0 not deleted, 1 deleted
}
