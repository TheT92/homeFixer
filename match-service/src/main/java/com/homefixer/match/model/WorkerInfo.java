package com.homefixer.match.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WorkerInfo {
    // 将uuid作为id给用户展示
    // Use uuid as id for user display
    private String uuid;
    private String firstName;
    private String lastName;
    private String email;
}
